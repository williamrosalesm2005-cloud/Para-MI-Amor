"""Aplicación web Python para publicar la página de Mi Koalita."""
import os
import sqlite3
from pathlib import Path

from flask import Flask, abort, jsonify, request, send_from_directory


BASE_DIR = Path(__file__).resolve().parent
PHOTOS_DIR = BASE_DIR / "fotos"
QUESTION_IDS = {"pregunta_1", "pregunta_2"}
app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 8 * 1024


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
    with sqlite3.connect(database_path(), timeout=10) as connection:
        ensure_answers_table(connection)
        connection.execute(
            """INSERT INTO respuestas_libro (pregunta_id, respuesta, actualizada_en)
               VALUES (?, ?, CURRENT_TIMESTAMP)
               ON CONFLICT(pregunta_id) DO UPDATE SET
                 respuesta = excluded.respuesta,
                 actualizada_en = CURRENT_TIMESTAMP""",
            (question_id, answer),
        )


def read_answer(question_id):
    with sqlite3.connect(database_path(), timeout=10) as connection:
        ensure_answers_table(connection)
        row = connection.execute(
            "SELECT respuesta FROM respuestas_libro WHERE pregunta_id = ?",
            (question_id,),
        ).fetchone()
    return row[0] if row else None


def delete_answer(question_id):
    with sqlite3.connect(database_path(), timeout=10) as connection:
        ensure_answers_table(connection)
        connection.execute(
            "DELETE FROM respuestas_libro WHERE pregunta_id = ?",
            (question_id,),
        )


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
    except (OSError, sqlite3.Error):
        app.logger.exception("No se pudo guardar la respuesta")
        return jsonify(error="No se pudo guardar ahora. Intenta de nuevo en un momento."), 503
    return jsonify(guardada=True), 201


@app.get("/api/respuesta")
def get_answer():
    question_id = request.args.get("id", "pregunta_1")
    if not isinstance(question_id, str) or question_id not in QUESTION_IDS:
        return jsonify(error="La pregunta indicada no es válida."), 400
    try:
        answer = read_answer(question_id)
    except sqlite3.Error:
        app.logger.exception("No se pudo leer la respuesta")
        return jsonify(error="No se pudo cargar la respuesta guardada."), 503
    return jsonify(respuesta=answer)


@app.delete("/api/respuesta")
def remove_answer():
    question_id = request.args.get("id", "pregunta_1")
    if not isinstance(question_id, str) or question_id not in QUESTION_IDS:
        return jsonify(error="La pregunta indicada no es válida."), 400
    try:
        delete_answer(question_id)
    except (OSError, sqlite3.Error):
        app.logger.exception("No se pudo borrar la respuesta")
        return jsonify(error="No se pudo reiniciar ahora. Intenta de nuevo en un momento."), 503
    return jsonify(borrada=True)


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8000"))
    app.run(host="0.0.0.0", port=port)
