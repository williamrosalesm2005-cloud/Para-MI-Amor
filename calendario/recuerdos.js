function renderSobre(mount, data, { el, button }) {
  const scene = el('section', 'recuerdos-envelope-scene');
  const letter = el('section', 'recuerdos-letter recuerdos-envelope-letter');
  const title = el('h3', '', data.title || 'La carta');
  const message = el('p', 'recuerdos-copy', data.text || 'Aquí va el mensaje que quieres guardar en el sobre.');
  letter.setAttribute('aria-hidden', 'true');
  letter.append(title, message);

  const envelope = button('', () => {
    const open = !envelope.classList.contains('is-open');
    envelope.classList.toggle('is-open', open);
    scene.classList.toggle('is-open', open);
    letter.setAttribute('aria-hidden', String(!open));
    envelope.setAttribute('aria-expanded', String(open));
    envelope.setAttribute('aria-label', open ? 'Cerrar el sobre' : 'Abrir el sobre');
    label.textContent = open ? 'Cerrar el sobre' : 'Abrir el sobre';
  }, 'recuerdos-envelope');
  const back = el('span', 'recuerdos-envelope-back');
  const front = el('span', 'recuerdos-envelope-front');
  const flap = el('span', 'recuerdos-envelope-flap');
  const seal = el('span', 'recuerdos-seal', '✦');
  seal.setAttribute('aria-hidden', 'true');
  const label = el('span', 'recuerdos-envelope-label', 'Abrir el sobre');
  const letterId = 'recuerdos-carta';
  letter.id = letterId;
  envelope.setAttribute('aria-controls', letterId);
  envelope.setAttribute('aria-expanded', 'false');
  envelope.setAttribute('aria-label', 'Abrir el sobre');
  for (const decoration of [back, front, flap, seal, label]) {
    decoration.setAttribute('aria-hidden', 'true');
    envelope.append(decoration);
  }
  scene.append(envelope, letter);
  mount.append(scene);
}

function renderValeCita(mount, data, { el }) {
  const ticket = el('article', 'recuerdos-date-ticket');
  ticket.setAttribute('aria-label', data.title || 'Entrada para una cita especial');
  const main = el('div', 'recuerdos-date-ticket-main');
  const kicker = el('span', 'recuerdos-date-ticket-kicker', 'INVITACIÓN ESPECIAL');
  const title = el('h3', '', data.title || 'Entrada para una cita especial');
  const detail = el('p', 'recuerdos-date-ticket-detail', data.detail || 'Una cita sorpresa para los dos.');
  const footer = el('span', 'recuerdos-date-ticket-footer', data.footer || 'CANJEABLE POR UN RECUERDO JUNTOS');
  const stub = el('div', 'recuerdos-date-ticket-stub');
  const mark = el('span', 'recuerdos-date-ticket-mark', '♡');
  mark.setAttribute('aria-hidden', 'true');
  main.append(kicker, title, detail, footer);
  stub.append(mark);
  ticket.append(main, stub);
  mount.append(ticket);
}

function renderRaspadita(mount, data, { el, signal }) {
  const scene = el('section', 'recuerdos-scratch');
  const title = el('h3', 'recuerdos-scratch-title', data.title || '5 razones por las que te amo');
  const instructions = el('p', 'recuerdos-scratch-instructions', data.instruction || 'Raspa cada recuadro dorado para descubrir las razones una por una.');
  instructions.id = 'raspa-instrucciones';
  const list = el('ol', 'recuerdos-scratch-reasons');
  const reasons = Array.isArray(data.reasons) ? data.reasons.slice(0, 5) : [];
  const progress = el('p', 'recuerdos-scratch-progress', `0 de ${reasons.length} razones descubiertas.`);
  progress.setAttribute('role', 'status');
  const finale = el('p', 'recuerdos-scratch-finale', 'Y estas son solo cinco de las muchísimas razones por las que te amo. ❤️');
  finale.hidden = true;
  let revealedCount = 0;

  scene.append(title, instructions, list, progress, finale);
  mount.append(scene);

  const prepareByCover = new Map();
  const observer = new ResizeObserver((entries) => {
    entries.forEach(({ target }) => prepareByCover.get(target)?.());
  });

  function makeScratch(reason, index) {
    const item = el('li', 'recuerdos-scratch-reason');
    const message = el('span', 'recuerdos-scratch-reason-text', reason);
    message.setAttribute('aria-hidden', 'true');
    const cover = el('div', 'recuerdos-scratch-reason-cover');
    cover.setAttribute('role', 'button');
    cover.setAttribute('tabindex', '0');
    cover.setAttribute('aria-label', `Raspa para descubrir la razón ${index + 1}`);
    cover.setAttribute('aria-describedby', instructions.id);
    const canvas = el('canvas', 'recuerdos-scratch-canvas');
    canvas.setAttribute('aria-hidden', 'true');
    const stamp = el('span', 'recuerdos-scratch-stamp', 'Raspa ✦');
    stamp.setAttribute('aria-hidden', 'true');
    cover.append(canvas, stamp);
    item.append(message, cover);
    list.append(item);

    let revealed = false;
    const reveal = (moveFocus = false) => {
      if (revealed) return;
      revealed = true;
      cover.hidden = true;
      item.classList.add('is-revealed');
      message.removeAttribute('aria-hidden');
      revealedCount += 1;
      progress.textContent = revealedCount === reasons.length
        ? `¡Descubriste las ${reasons.length} razones!`
        : `${revealedCount} de ${reasons.length} razones descubiertas. Sigue raspando.`;
      if (revealedCount === reasons.length) finale.hidden = false;
      if (moveFocus) {
        message.tabIndex = -1;
        message.focus();
      }
    };

    cover.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      reveal(true);
    }, { signal });

    const paint = canvas.getContext('2d', { willReadFrequently: true });
    if (!paint) return;

    const prepare = () => {
      const width = cover.clientWidth;
      const height = cover.clientHeight;
      if (!width || !height || revealed || (canvas.width === width && canvas.height === height)) return;
      canvas.width = width;
      canvas.height = height;
      const gold = paint.createLinearGradient(0, 0, width, height);
      gold.addColorStop(0, '#9b642f');
      gold.addColorStop(.22, '#f7dc91');
      gold.addColorStop(.48, '#bd873b');
      gold.addColorStop(.74, '#f6dfa0');
      gold.addColorStop(1, '#a66d34');
      paint.globalCompositeOperation = 'source-over';
      paint.fillStyle = gold;
      paint.fillRect(0, 0, width, height);
      paint.strokeStyle = '#fff7dc55';
      paint.lineWidth = 1;
      for (let offset = -height; offset < width; offset += 18) {
        paint.beginPath();
        paint.moveTo(offset, 0);
        paint.lineTo(offset + height, height);
        paint.stroke();
      }
      paint.globalCompositeOperation = 'destination-out';
      paint.lineWidth = 22;
      paint.lineCap = 'round';
      paint.lineJoin = 'round';
    };
    prepareByCover.set(cover, prepare);
    observer.observe(cover);

    let activePointer;
    let lastPoint;
    const erase = (event) => {
      const bounds = canvas.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const point = [
        Math.max(0, Math.min(canvas.width, (event.clientX - bounds.left) * canvas.width / bounds.width)),
        Math.max(0, Math.min(canvas.height, (event.clientY - bounds.top) * canvas.height / bounds.height)),
      ];
      if (lastPoint) {
        paint.beginPath();
        paint.moveTo(...lastPoint);
        paint.lineTo(...point);
        paint.stroke();
      } else {
        paint.beginPath();
        paint.arc(...point, 12, 0, Math.PI * 2);
        paint.fill();
      }
      lastPoint = point;
      stamp.hidden = true;
    };

    const assess = () => {
      const { width, height } = canvas;
      if (!width || !height || revealed) return;
      const pixels = paint.getImageData(0, 0, width, height).data;
      let sampled = 0;
      let cleared = 0;
      for (let y = 4; y < height; y += 8) {
        for (let x = 4; x < width; x += 8) {
          sampled += 1;
          if (pixels[(y * width + x) * 4 + 3] < 50) cleared += 1;
        }
      }
      if (sampled && cleared / sampled >= .4) reveal();
    };

    canvas.addEventListener('pointerdown', (event) => {
      if (activePointer !== undefined || event.button !== 0) return;
      prepare();
      activePointer = event.pointerId;
      canvas.setPointerCapture(event.pointerId);
      erase(event);
    }, { signal });
    canvas.addEventListener('pointermove', (event) => {
      if (event.pointerId === activePointer) erase(event);
    }, { signal });
    const finish = (event) => {
      if (event.pointerId !== activePointer) return;
      activePointer = undefined;
      lastPoint = undefined;
      assess();
    };
    canvas.addEventListener('pointerup', finish, { signal });
    canvas.addEventListener('pointercancel', finish, { signal });
    prepare();
  }

  reasons.forEach(makeScratch);
  signal.addEventListener('abort', () => {
    observer.disconnect();
    prepareByCover.clear();
  }, { once: true });
}

const defaultPins = [
  { x: 20, y: 65 },
  { x: 49, y: 30 },
  { x: 79, y: 57 },
];

function position(value, fallback) {
  const number = Number(value);
  return value != null && Number.isFinite(number) ? Math.min(86, Math.max(14, number)) : fallback;
}

function showEntry(target, entry, heading, fallback, el) {
  const title = el('h3', '', heading);
  const message = el('p', 'recuerdos-copy', entry.text || fallback);
  target.replaceChildren(title, message);

  if (entry.image) {
    const image = el('img', 'recuerdos-media');
    image.src = entry.image;
    image.alt = entry.alt || heading;
    target.append(image);
  }
  for (const kind of ['audio', 'video']) {
    if (!entry[kind]) continue;
    const player = el(kind, 'recuerdos-media');
    player.src = entry[kind];
    player.controls = true;
    player.preload = 'none';
    player.setAttribute('aria-label', heading);
    if (kind === 'video') player.playsInline = true;
    target.append(player);
  }
}

function clearPlayers(node) {
  node.querySelectorAll('audio,video').forEach((player) => player.pause());
}

function renderMapa(mount, data, { el, button, signal }) {
  const instructions = el('p', 'recuerdos-instructions', 'Toca un marcador para descubrir qué guarda ese lugar.');
  const map = el('div', 'recuerdos-map');
  const compass = el('span', 'recuerdos-compass', '✧');
  compass.setAttribute('aria-hidden', 'true');
  map.append(compass);
  const panel = el('section', 'recuerdos-caption');
  panel.setAttribute('aria-live', 'polite');

  const entries = Array.isArray(data.pins) && data.pins.length ? data.pins.slice(0, 8) : defaultPins;
  const pins = entries.map((entry, index) => {
    const fallback = defaultPins[index % defaultPins.length];
    const label = entry.title || 'Lugar ' + (index + 1);
    const marker = button(String(index + 1), () => select(index), 'recuerdos-pin');
    marker.setAttribute('aria-label', label);
    marker.style.setProperty('--pin-x', position(entry.x, fallback.x) + '%');
    marker.style.setProperty('--pin-y', position(entry.y, fallback.y) + '%');
    map.append(marker);
    return marker;
  });

  function select(index) {
    clearPlayers(panel);
    pins.forEach((marker, pinIndex) => marker.setAttribute('aria-pressed', String(index === pinIndex)));
    const entry = entries[index];
    showEntry(panel, entry, entry.title || 'Lugar ' + (index + 1), 'Aquí puedes anotar qué hace especial este lugar.', el);
  }

  mount.append(instructions, map, panel);
  select(0);
  signal.addEventListener('abort', () => clearPlayers(panel), { once: true });
}

function renderFlor(mount, data, { el, button }) {
  const instructions = el('p', 'recuerdos-instructions', 'Toca las tres gotitas para hacerla florecer.');
  const scene = el('div', 'recuerdos-flor-scene');
  const plant = el('div', 'recuerdos-flor-plant');
  const stem = el('span', 'recuerdos-flor-stem');
  const leftLeaf = el('span', 'recuerdos-flor-leaf recuerdos-flor-leaf-left');
  const rightLeaf = el('span', 'recuerdos-flor-leaf recuerdos-flor-leaf-right');
  const blossom = el('span', 'recuerdos-flor-blossom');
  const center = el('span', 'recuerdos-flor-center', '♥');
  const pot = el('span', 'recuerdos-flor-pot');
  const drops = el('div', 'recuerdos-flor-drops');
  const status = el('p', 'recuerdos-instructions recuerdos-flor-status', '0 de 3 gotitas.');
  const reveal = el('section', 'recuerdos-flor-reveal');
  const revealTitle = el('h4', '', 'Floreció para ti');
  const message = el('p', 'recuerdos-copy', data.text || 'Así como esta flor florece gota a gota, mi amor por ti crece cada día. Aun con kilómetros de por medio, llenas mis días de luz. Te amo.');
  const dropButtons = [];

  scene.setAttribute('role', 'img');
  scene.setAttribute('aria-label', 'Una flor que crecerá al recibir tres gotitas.');
  for (const decoration of [stem, leftLeaf, rightLeaf, blossom, pot]) {
    decoration.setAttribute('aria-hidden', 'true');
  }
  for (let index = 0; index < 8; index += 1) {
    const petal = el('span', 'recuerdos-flor-petal');
    petal.style.setProperty('--petal-angle', index * 45 + 'deg');
    petal.style.setProperty('--petal-delay', index * 55 + 'ms');
    petal.setAttribute('aria-hidden', 'true');
    blossom.append(petal);
  }
  center.setAttribute('aria-hidden', 'true');
  blossom.append(center);
  plant.append(stem, leftLeaf, rightLeaf, blossom);
  scene.append(plant, pot);

  reveal.setAttribute('aria-live', 'polite');
  reveal.hidden = true;
  reveal.append(revealTitle, message);

  function updateFlower() {
    const watered = dropButtons.filter(drop => drop.getAttribute('aria-pressed') === 'true').length;
    const heights = [28, 62, 96, 130];
    const stemHeight = heights[watered];
    const bloomed = watered === 3;
    scene.dataset.watered = String(watered);
    scene.style.setProperty('--flower-stem-height', stemHeight + 'px');
    scene.style.setProperty('--flower-blossom-bottom', stemHeight - 4 + 'px');
    scene.style.setProperty('--flower-leaf-bottom', Math.round(28 + stemHeight * .52 - 8) + 'px');
    scene.classList.toggle('is-growing', watered > 0);
    scene.classList.toggle('is-bloomed', bloomed);
    scene.setAttribute('aria-label', bloomed
      ? 'La flor ha florecido.'
      : 'Una flor creciendo con ' + watered + ' de 3 gotitas.');
    status.textContent = watered + ' de 3 gotitas.';
    status.hidden = bloomed;
    instructions.hidden = bloomed;
    instructions.textContent = 'Toca las tres gotitas para hacerla florecer.';
    reveal.hidden = !bloomed;
  }

  for (let index = 0; index < 3; index += 1) {
    const drop = button('💧', () => {
      const watered = drop.getAttribute('aria-pressed') !== 'true';
      drop.setAttribute('aria-pressed', String(watered));
      drop.setAttribute('aria-label', 'Gotita ' + (index + 1) + (watered ? ', usada' : ', disponible'));
      updateFlower();
    }, 'recuerdos-flor-drop');
    drop.setAttribute('aria-label', 'Gotita ' + (index + 1) + ', disponible');
    drop.setAttribute('aria-pressed', 'false');
    drops.append(drop);
    dropButtons.push(drop);
  }

  mount.append(instructions, scene, drops, status, reveal);
  updateFlower();
}

function renderCapsula(mount, data, { el, button, day }) {
  const shell = el('section', 'recuerdos-capsule');
  const icon = el('span', 'recuerdos-capsule-icon', '✦');
  icon.setAttribute('aria-hidden', 'true');
  const label = el('label', '', data.prompt || 'Escribe un deseo o un plan para el futuro.');
  const field = el('textarea', 'recuerdos-note');
  const status = el('p', 'recuerdos-instructions');
  const storageKey = 'koalita-adviento-capsula-' + day;
  field.maxLength = 1000;
  field.id = 'recuerdos-capsula-' + day;
  field.rows = 4;
  label.htmlFor = field.id;
  status.setAttribute('role', 'status');
  try {
    field.value = localStorage.getItem(storageKey) || '';
  } catch {
    status.textContent = 'Este navegador no permite guardar notas.';
  }

  const save = button('Guardar en la cápsula', () => {
    const note = field.value.trim();
    if (!note) {
      status.textContent = 'Escribe algo para guardar primero.';
      field.focus();
      return;
    }
    try {
      localStorage.setItem(storageKey, note);
      status.textContent = 'Tu nota quedó guardada en este navegador.';
    } catch {
      status.textContent = 'No se pudo guardar la nota en este navegador.';
    }
  });
  shell.append(icon, label, field, save, status);
  mount.append(shell);
}

function renderFechas(mount, data, { el, signal }) {
  const entries = data.entries?.length ? Array.from(data.entries, entry => entry || {}) : [{}, {}, {}];
  const instructions = el('label', 'recuerdos-instructions', 'Desliza para recorrer nuestros recuerdos.');
  const rail = el('div', 'recuerdos-date-rail');
  const stops = el('div', 'recuerdos-stops');
  stops.style.setProperty('--date-count', String(entries.length));
  const range = el('input', 'recuerdos-range');
  const panel = el('section', 'recuerdos-caption');
  panel.setAttribute('aria-live', 'polite');
  range.type = 'range';
  range.min = 0;
  range.max = entries.length - 1;
  range.step = 1;
  range.value = 0;
  range.id = 'recuerdos-fechas';
  instructions.htmlFor = range.id;

  const labels = entries.map((entry, index) => {
    const label = el('span', '', entry.date || 'Fecha ' + (index + 1));
    stops.append(label);
    return label;
  });

  const update = () => {
    const index = Number(range.value);
    const entry = entries[index];
    const date = entry.date || 'Fecha ' + (index + 1);
    clearPlayers(panel);
    labels.forEach((label, labelIndex) => label.classList.toggle('is-active', index === labelIndex));
    range.setAttribute('aria-valuetext', date);
    showEntry(panel, entry, entry.title || date, 'Aquí va el recuerdo de esta fecha.', el);
  };

  rail.append(range, stops);
  mount.append(instructions, rail, panel);
  range.addEventListener('input', update);
  signal.addEventListener('abort', () => clearPlayers(panel), { once: true });
  update();
}

export const recuerdos = {
  sobre: renderSobre,
  valeCita: renderValeCita,
  raspadita: renderRaspadita,
  mapa: renderMapa,
  flor: renderFlor,
  capsula: renderCapsula,
  fechas: renderFechas,
};
