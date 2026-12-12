"""Aplicación web Python para publicar la página de Mi Koalita."""
import base64
import json
import os
import sqlite3
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

from cryptography.fernet import Fernet, InvalidToken
from flask import Flask, abort, jsonify, request, send_from_directory


BASE_DIR = Path(__file__).resolve().parent
PHOTOS_DIR = BASE_DIR / "fotos"
QUESTION_IDS = {"pregunta_1", "pregunta_2"}
app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 8 * 1024


class AnswerAlreadyExists(Exception):
    """La respuesta de esta pregunta ya fue guardada."""


class AnswerStorageError(Exception):
    """No se pudo leer o escribir el almacenamiento persistente."""


class GitHubConflict(Exception):
    """GitHub rechazó crear un archivo que ya existe."""


def github_storage_config():
    token = os.environ.get("GITHUB_TOKEN", "").strip()
    encryption_key = os.environ.get("ANSWER_ENCRYPTION_KEY", "").strip()
    if not encryption_key:
        if os.environ.get("RENDER_SERVICE_ID"):
            raise AnswerStorageError(
                "Falta configurar ANSWER_ENCRYPTION_KEY en Render."
            )
        return None
    try:
        cipher = Fernet(encryption_key.encode("ascii"))
    except (ValueError, UnicodeEncodeError) as error:
        raise AnswerStorageError("ANSWER_ENCRYPTION_KEY no es válida.") from error

    repository = os.environ.get(
        "GITHUB_REPOSITORY", "williamrosalesm2005-cloud/Para-MI-Amor"
    ).strip()
    branch = os.environ.get("GITHUB_BRANCH", "main").strip()
    if not repository or "/" not in repository or not branch:
        raise AnswerStorageError("Revisa GITHUB_REPOSITORY y GITHUB_BRANCH.")
    return token, cipher, repository, branch


def github_contents_request(method, repository, branch, file_path, token, payload=None):
    encoded_path = urllib.parse.quote(file_path, safe="/")
    encoded_branch = urllib.parse.quote(branch, safe="")
    url = f"https://api.github.com/repos/{repository}/contents/{encoded_path}"
    if method == "GET":
        url += f"?ref={encoded_branch}"
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "mi-koalita-answer-storage",
        "X-GitHub-Api-Version": "2022-11-28",
    }
    if token:
        headers["Authorization"] = f"Bearer {token}"
    body = None
    if payload is not None:
        body = json.dumps(payload).encode("utf-8")
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=20) as response:
            content = response.read()
    except urllib.error.HTTPError as error:
        if method == "GET" and error.code == 404:
            return None
        if method == "PUT" and error.code in (409, 422):
            raise GitHubConflict from error
        raise AnswerStorageError(
            f"GitHub no pudo guardar la respuesta (HTTP {error.code})."
        ) from error
    except (urllib.error.URLError, TimeoutError, OSError) as error:
        raise AnswerStorageError("No se pudo conectar con GitHub para guardar.") from error
    try:
        return json.loads(content.decode("utf-8")) if content else {}
    except (UnicodeDecodeError, json.JSONDecodeError) as error:
        raise AnswerStorageError("GitHub devolvió una respuesta que no se pudo leer.") from error


def read_github_answer(question_id, config):
    token, cipher, repository, branch = config
    file_path = f"respuestas/{question_id}.json"
    result = github_contents_request(
        "GET", repository, branch, file_path, token
    )
    if result is None:
        return None
    try:
        encoded_file = result["content"].encode("ascii")
        saved_file = json.loads(base64.b64decode(encoded_file).decode("utf-8"))
        encrypted_answer = saved_file["respuesta_encriptada"].encode("ascii")
        return cipher.decrypt(encrypted_answer).decode("utf-8")
    except (KeyError, ValueError, UnicodeDecodeError, TypeError, InvalidToken) as error:
        raise AnswerStorageError("El archivo de respuesta guardado no se puede leer.") from error


def save_github_answer(question_id, answer, config):
    token, cipher, repository, branch = config
    if read_github_answer(question_id, config) is not None:
        raise AnswerAlreadyExists
    if not token:
        raise AnswerStorageError(
            "Falta configurar GITHUB_TOKEN en Render para guardar la primera respuesta."
        )

    file_path = f"respuestas/{question_id}.json"
    saved_file = json.dumps(
        {"respuesta_encriptada": cipher.encrypt(answer.encode("utf-8")).decode("ascii")},
        ensure_ascii=False,
        indent=2,
    ) + "\n"
    payload = {
        "message": f"Guardar respuesta única: {question_id}",
        "content": base64.b64encode(saved_file.encode("utf-8")).decode("ascii"),
        "branch": branch,
    }
    try:
        github_contents_request(
            "PUT", repository, branch, file_path, token, payload
        )
    except GitHubConflict as error:
        # La creación sin SHA es atómica: si dos personas responden a la vez,
        # solo una puede crear el archivo; la otra recibe este conflicto.
        if read_github_answer(question_id, config) is not None:
            raise AnswerAlreadyExists from error
        raise AnswerStorageError("GitHub no pudo registrar la respuesta.") from error


def database_path():
    """Use Render's mounted disk when APP_DATA_DIR is configured."""
    data_dir = Path(os.environ.get("APP_DATA_DIR", BASE_DIR / "data"))
    data_dir.mkdir(parents=True, exist_ok=True)
    return data_dir / "respuestas.sqlite3"


def ensure_answers_table(connection):
    connection.execute(
        """CREATE TABLE IF NOT EXISTS respuestas_libro (
            pregunta_id TEXT PRIMARY KEY,
            respuesta TEXT NOT NULL,
            actualizada_en TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        )"""
    )
    legacy_table = connection.execute(
        "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'respuestas'"
    ).fetchone()
    if legacy_table:
        connection.execute(
            """INSERT OR IGNORE INTO respuestas_libro (pregunta_id, respuesta)
               SELECT 'pregunta_1', respuesta FROM respuestas WHERE id = 1"""
        )
        connection.execute("DELETE FROM respuestas WHERE id = 1")


def save_answer(question_id, answer):
    config = github_storage_config()
    if config:
        save_github_answer(question_id, answer, config)
        return
    with sqlite3.connect(database_path(), timeout=10) as connection:
        ensure_answers_table(connection)
        try:
            connection.execute(
                """INSERT INTO respuestas_libro (pregunta_id, respuesta, actualizada_en)
                   VALUES (?, ?, CURRENT_TIMESTAMP)""",
                (question_id, answer),
            )
        except sqlite3.IntegrityError as error:
            raise AnswerAlreadyExists from error


def read_answer(question_id):
    config = github_storage_config()
    if config:
        return read_github_answer(question_id, config)
    with sqlite3.connect(database_path(), timeout=10) as connection:
        ensure_answers_table(connection)
        row = connection.execute(
            "SELECT respuesta FROM respuestas_libro WHERE pregunta_id = ?",
            (question_id,),
        ).fetchone()
    return row[0] if row else None


@app.get("/")
@app.get("/index.html")
def home():
    return send_from_directory(BASE_DIR, "index.html")


@app.get("/styles.css")
def styles():
    return send_from_directory(BASE_DIR, "styles.css")


@app.get("/historia.html")
def timeline():
    return send_from_directory(BASE_DIR, "historia.html")


@app.get("/adviento.html", defaults={"filename": "adviento.html"})
@app.get("/adviento.css", defaults={"filename": "adviento.css"})
@app.get("/adviento.js", defaults={"filename": "adviento.js"})
def advent_asset(filename):
    return send_from_directory(BASE_DIR, filename)


@app.get("/calendario/<filename>")
def advent_experience_asset(filename):
    if Path(filename).suffix not in {".css", ".js"}:
        abort(404)
    return send_from_directory(BASE_DIR / "calendario", filename)


@app.get("/fotos/<path:filename>")
def photo(filename):
    if Path(filename).name != filename:
        abort(404)
    return send_from_directory(PHOTOS_DIR, filename)


@app.post("/api/respuesta")
def persist_answer():
    payload = request.get_json(silent=True) or {}
    question_id = payload.get("id", "pregunta_1")
    answer = payload.get("respuesta")
    if not isinstance(question_id, str) or question_id not in QUESTION_IDS:
        return jsonify(error="La pregunta indicada no es válida."), 400
    if not isinstance(answer, str) or not answer.strip() or len(answer.strip()) > 600:
        return jsonify(error="La respuesta debe tener entre 1 y 600 caracteres."), 400
    try:
        save_answer(question_id, answer.strip())
    except AnswerAlreadyExists:
        return jsonify(error="Esta pregunta ya fue respondida y solo se permite una respuesta."), 409
    except (OSError, sqlite3.Error, AnswerStorageError) as error:
        app.logger.exception("No se pudo guardar la respuesta")
        message = str(error) if isinstance(error, AnswerStorageError) else "No se pudo guardar ahora. Intenta de nuevo en un momento."
        return jsonify(error=message), 503
    return jsonify(guardada=True), 201


@app.get("/api/respuesta")
def get_answer():
    question_id = request.args.get("id", "pregunta_1")
    if not isinstance(question_id, str) or question_id not in QUESTION_IDS:
        return jsonify(error="La pregunta indicada no es válida."), 400
    try:
        answer = read_answer(question_id)
    except (sqlite3.Error, AnswerStorageError) as error:
        app.logger.exception("No se pudo leer la respuesta")
        message = str(error) if isinstance(error, AnswerStorageError) else "No se pudo cargar la respuesta guardada."
        return jsonify(error=message), 503
    return jsonify(respuesta=answer)


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8000"))
    app.run(host="0.0.0.0", port=port)
