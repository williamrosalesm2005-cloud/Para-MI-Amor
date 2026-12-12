import { calendario } from './calendario/contenido.js?v=dos-meses20-v3';
import { recuerdos } from './calendario/recuerdos.js?v=casilla15-fechas-v1';
import { juegos } from './calendario/juegos.js?v=sin-barra-guitarra-v1';
import { sonido } from './calendario/sonido.js?v=llamada14-sin-barra-v1';
import { escenas } from './calendario/escenas.js?v=fuegos22-v2';
import { prepararConcierto } from './calendario/concierto.js?v=concierto-canciones-v2';

const calendarSize = calendario.length;
const renderers = { ...recuerdos, ...juegos, ...sonido, ...escenas, normal: renderNormal, texto: renderText };
const giftWraps = { 1: 'vino', 4: 'rosa', 9: 'verde', 12: 'rosa', 20: 'vino', 24: 'dorado' };
const doorWatermarks = {
  6: 'fotos/cerati-marca-01.jpg',
  18: 'fotos/cerati-marca-02.jpg',
  21: 'fotos/cerati-marca-03.jpg',
};
const storagePrefix = 'koalita-adviento-2026-final-';
const calendarGrid = document.querySelector('#advent-grid');
const calendarStatus = document.querySelector('#advent-status');
const progress = document.querySelector('#advent-progress');
const count = document.querySelector('#advent-count');
const dialog = document.querySelector('#advent-dialog');
const continueButton = document.querySelector('#advent-continue');
const openConcert = prepararConcierto(document.querySelector('#advent-concert'));
const slotTitle = document.querySelector('#advent-slot-title');
const interior = document.querySelector('#advent-interior');
const doors = [];
let openedThrough = 0;
let experience;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function button(text, onClick, className = 'experience-button') {
  const node = el('button', className, text);
  node.type = 'button';
  node.addEventListener('click', onClick);
  return node;
}

function renderNormal(mount, data) {
  const photo = data.image
    ? el('img', 'advent-normal-photo')
    : el('div', 'advent-placeholder advent-photo-slot', 'Espacio para la foto');
  if (data.image) {
    photo.src = data.image;
    photo.alt = data.alt || '';
  }

  const message = data.text
    ? el('p', 'advent-normal-message', data.text)
    : el('div', 'advent-placeholder advent-message-slot', 'Espacio para el mensaje');
  mount.append(photo, message);
}

function renderText(mount, data) {
  if (data.text) mount.append(el('p', 'advent-normal-message', data.text));
}

function updateDoors() {
  for (const [index, button] of doors.entries()) {
    const day = index + 1;
    const isOpened = day <= openedThrough;
    const isNext = day === openedThrough + 1;
    const state = isOpened ? 'abierta' : isNext ? 'abrir' : 'cerrada';

    button.disabled = !isOpened && !isNext;
    button.classList.toggle('advent-door-next', isNext);
    button.classList.toggle('advent-door-opened', isOpened);
    button.setAttribute('aria-label', `Casilla ${day}, ${state}`);
  }

  progress.value = openedThrough;
  count.textContent = `${openedThrough} de ${calendarSize}`;
  calendarStatus.textContent = openedThrough === calendarSize
    ? 'Ya abriste las 24 casillas.'
    : `La siguiente es la casilla ${openedThrough + 1}.`;
  continueButton.hidden = openedThrough !== calendarSize;
}

function restoreProgress() {
  try {
    while (openedThrough < calendarSize && localStorage.getItem(`${storagePrefix}${openedThrough + 1}`) === '1') {
      openedThrough += 1;
    }
  } catch {
    // El progreso se conserva durante la visita aunque el navegador bloquee el almacenamiento.
  }
  updateDoors();
}

function openSlot(day) {
  if (day > openedThrough + 1 || dialog.open) return;

  slotTitle.textContent = `Casilla ${day}`;
  experience?.abort();
  experience = new AbortController();
  interior.replaceChildren();
  const { tipo, ...data } = calendario[day - 1];
  renderers[tipo](interior, data, { el, button, day, signal: experience.signal });
  dialog.showModal();
  if (day <= openedThrough) return;

  openedThrough = day;
  updateDoors();
  try {
    localStorage.setItem(`${storagePrefix}${day}`, '1');
  } catch {
    // La siguiente casilla se desbloquea también sin almacenamiento.
  }
}

for (let day = 1; day <= calendarSize; day += 1) {
  const item = document.createElement('li');
  const button = document.createElement('button');
  const number = document.createElement('span');
  const wrap = giftWraps[day];

  button.type = 'button';
  button.className = 'advent-door';
  button.setAttribute('aria-haspopup', 'dialog');

  if (wrap) {
    const bow = document.createElement('span');
    bow.className = 'advent-gift-bow';
    bow.setAttribute('aria-hidden', 'true');
    button.dataset.wrap = wrap;
    button.append(bow);
  }

  const watermark = doorWatermarks[day];
  if (watermark && !wrap) {
    button.dataset.watermark = 'true';
    button.style.setProperty('--door-watermark-image', `url("${new URL(watermark, document.baseURI).href}")`);
  }

  number.className = 'advent-door-number';
  number.textContent = day;
  button.append(number);
  button.addEventListener('click', () => openSlot(day));
  item.append(button);
  calendarGrid.append(item);
  doors.push(button);
}

restoreProgress();
document.querySelector('#advent-toolbar').hidden = false;
dialog.querySelector('.advent-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => {
  if (dialog.open) return;
  experience?.abort();
  experience = undefined;
  interior.replaceChildren();
});
continueButton.addEventListener('click', () => {
  if (openedThrough === calendarSize) openConcert();
});
window.addEventListener('storage', (event) => {
  if (event.key?.startsWith(storagePrefix)) restoreProgress();
});
