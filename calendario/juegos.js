const width = 640;
const height = 420;

function drawing(el, label) {
  const canvas = el('canvas', 'game-canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', label);
  return { canvas, context: canvas.getContext('2d') };
}

function statusLine(el, text) {
  const status = el('p', 'game-status', text);
  status.setAttribute('role', 'status');
  return status;
}

function roundedPath(context, x, y, boxWidth, boxHeight, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.lineTo(x + boxWidth - radius, y);
  context.quadraticCurveTo(x + boxWidth, y, x + boxWidth, y + radius);
  context.lineTo(x + boxWidth, y + boxHeight - radius);
  context.quadraticCurveTo(x + boxWidth, y + boxHeight, x + boxWidth - radius, y + boxHeight);
  context.lineTo(x + radius, y + boxHeight);
  context.quadraticCurveTo(x, y + boxHeight, x, y + boxHeight - radius);
  context.lineTo(x, y + radius);
  context.quadraticCurveTo(x, y, x + radius, y);
  context.closePath();
}

function saveImage(canvas, filename) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

function star(context, x, y, radius, color) {
  context.beginPath();
  for (let index = 0; index < 10; index += 1) {
    const angle = -Math.PI / 2 + index * Math.PI / 5;
    const length = index % 2 === 0 ? radius : radius * .42;
    const pointX = x + Math.cos(angle) * length;
    const pointY = y + Math.sin(angle) * length;
    if (index === 0) context.moveTo(pointX, pointY);
    else context.lineTo(pointX, pointY);
  }
  context.closePath();
  context.fillStyle = color;
  context.fill();
}

function lineDecoration(context, x, y, mark) {
  if (mark.shape === 'star') {
    star(context, x, y, 17, mark.color);
    return;
  }

  context.save();
  context.translate(x, y);
  context.shadowColor = '#31182950';
  context.shadowBlur = 8;
  context.fillStyle = mark.color;
  if (mark.shape === 'heart') {
    context.beginPath();
    context.moveTo(0, 12);
    context.bezierCurveTo(-4, 8, -15, 0, -14, -7);
    context.bezierCurveTo(-13, -15, -3, -15, 0, -7);
    context.bezierCurveTo(4, -15, 14, -14, 14, -6);
    context.bezierCurveTo(14, 1, 5, 9, 0, 12);
    context.closePath();
    context.fill();
  } else if (mark.shape === 'diamond') {
    context.rotate(Math.PI / 4);
    context.fillRect(-10, -10, 20, 20);
  } else {
    context.beginPath();
    context.arc(0, 0, 13, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

function treeDecoration(context, x, y, mark) {
  context.save();
  context.translate(x, y);

  if (mark.shape === 'star') {
    context.shadowColor = mark.color;
    context.shadowBlur = 15;
    star(context, 0, 0, 17, mark.color);
    context.shadowBlur = 0;
    context.beginPath();
    context.arc(-3, -4, 2.5, 0, Math.PI * 2);
    context.fillStyle = '#fff9df';
    context.fill();
  } else if (mark.shape === 'heart') {
    context.beginPath();
    context.moveTo(0, 14);
    context.bezierCurveTo(-5, 9, -17, 1, -15, -7);
    context.bezierCurveTo(-13, -17, -2, -16, 0, -8);
    context.bezierCurveTo(3, -17, 15, -16, 16, -7);
    context.bezierCurveTo(18, 1, 6, 10, 0, 14);
    context.closePath();
    context.fillStyle = mark.color;
    context.shadowColor = mark.color;
    context.shadowBlur = 11;
    context.fill();
    context.shadowBlur = 0;
    context.beginPath();
    context.arc(-6, -8, 2.4, 0, Math.PI * 2);
    context.fillStyle = '#ffffffb8';
    context.fill();
  } else if (mark.shape === 'diamond') {
    const gem = context.createLinearGradient(-12, -13, 12, 13);
    gem.addColorStop(0, '#ffffff');
    gem.addColorStop(.32, mark.color);
    gem.addColorStop(1, '#79a9c9');
    context.beginPath();
    context.moveTo(0, -14);
    context.lineTo(12, -4);
    context.lineTo(9, 9);
    context.lineTo(0, 15);
    context.lineTo(-9, 9);
    context.lineTo(-12, -4);
    context.closePath();
    context.fillStyle = gem;
    context.shadowColor = mark.color;
    context.shadowBlur = 10;
    context.fill();
    context.shadowBlur = 0;
    context.strokeStyle = '#ffffffa8';
    context.lineWidth = 1.5;
    context.stroke();
  } else {
    context.beginPath();
    context.moveTo(0, -12);
    context.lineTo(0, -16);
    context.strokeStyle = '#f8dfa5';
    context.lineWidth = 1.5;
    context.stroke();
    context.fillStyle = '#e7c16f';
    context.fillRect(-4, -13, 8, 4);
    const bauble = context.createRadialGradient(-5, -6, 1, 1, 2, 15);
    bauble.addColorStop(0, '#ffffff');
    bauble.addColorStop(.28, mark.color);
    bauble.addColorStop(1, mark.color);
    context.beginPath();
    context.arc(0, 1, 13, 0, Math.PI * 2);
    context.fillStyle = bauble;
    context.shadowColor = mark.color;
    context.shadowBlur = 11;
    context.fill();
    context.shadowBlur = 0;
    context.beginPath();
    context.ellipse(-4, -4, 2.5, 4, -.45, 0, Math.PI * 2);
    context.fillStyle = '#ffffffa8';
    context.fill();
  }

  context.restore();
}

function movableArtwork(canvas, marks, positionForNewMark, redraw, canPlace = () => true, onAdd = () => {}) {
  const items = [];
  let selected = 0;
  let moving = null;

  function getPoint(event) {
    const rect = canvas.getBoundingClientRect();
    const style = getComputedStyle(canvas);
    const borderLeft = Number.parseFloat(style.borderLeftWidth) || 0;
    const borderRight = Number.parseFloat(style.borderRightWidth) || 0;
    const borderTop = Number.parseFloat(style.borderTopWidth) || 0;
    const borderBottom = Number.parseFloat(style.borderBottomWidth) || 0;
    const drawableWidth = Math.max(1, rect.width - borderLeft - borderRight);
    const drawableHeight = Math.max(1, rect.height - borderTop - borderBottom);
    return {
      x: Math.max(15, Math.min(width - 15, (event.clientX - rect.left - borderLeft) * width / drawableWidth)),
      y: Math.max(15, Math.min(height - 15, (event.clientY - rect.top - borderTop) * height / drawableHeight)),
    };
  }

  function add(point) {
    if (items.length >= 32 || !canPlace(point)) return null;
    const placed = { ...point, mark: marks[selected] };
    items.push(placed);
    redraw(items);
    onAdd(placed, items.length);
    return placed;
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || !event.isPrimary) return;
    const point = getPoint(event);
    const previous = [...items].reverse().find((item) => Math.hypot(item.x - point.x, item.y - point.y) < 24);
    moving = previous || add(point);
    if (moving) canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!moving || !canvas.hasPointerCapture(event.pointerId)) return;
    const point = getPoint(event);
    if (!canPlace(point)) return;
    Object.assign(moving, point);
    redraw(items);
  });
  canvas.addEventListener('lostpointercapture', () => { moving = null; });

  return {
    select(index) { selected = index; },
    place() { return add(positionForNewMark(items.length)); },
    reset() {
      items.length = 0;
      redraw(items);
    },
    get count() { return items.length; },
  };
}

function markerControls(el, button, marks, selection) {
  const controls = el('div', 'game-markers');
  const buttons = marks.map((mark, index) => {
    const control = button(mark.label, () => {
      selection.select(index);
      buttons.forEach((option, position) => option.setAttribute('aria-pressed', String(position === index)));
    }, 'experience-button game-marker');
    control.style.setProperty('--mark-color', mark.color);
    control.setAttribute('aria-pressed', String(index === 0));
    controls.append(control);
    return control;
  });
  return controls;
}

function treeOrnamentControls(el, button, marks, selection, status) {
  const palette = el('div', 'game-tree-palette');
  const heading = el('p', 'game-tree-palette-label', 'Toca un adorno para colocarlo:');
  const controls = el('div', 'game-tree-ornaments');
  const options = marks.map((mark, index) => {
    const control = button('', () => {
      selection.select(index);
      options.forEach((option, position) => option.setAttribute('aria-pressed', String(position === index)));
      if (!selection.place()) status.textContent = 'El árbol ya tiene muchos adornos. Puedes empezar de nuevo para despejarlo.';
    }, 'game-tree-ornament');
    const icon = el('span', 'game-tree-ornament-icon', mark.symbol);
    const label = el('span', 'game-tree-ornament-label', mark.label);
    icon.setAttribute('aria-hidden', 'true');
    icon.style.setProperty('--ornament-color', mark.color);
    control.setAttribute('aria-label', 'Colocar ' + mark.label);
    control.setAttribute('aria-pressed', String(index === 0));
    control.title = 'Colocar ' + mark.label;
    control.append(icon, label);
    controls.append(control);
    return control;
  });
  palette.append(heading, controls);
  return palette;
}

function constellation(mount, data, { el, button }) {
  const defaultPoints = [[50, 79], [22, 53], [18, 34], [29, 19], [50, 30], [71, 19], [82, 34], [78, 53]];
  const points = Array.isArray(data.points) && data.points.length >= 3 && data.points.length <= 12
    && data.points.every((point) => Array.isArray(point) && point.length === 2
      && point.every((coordinate) => Number.isFinite(coordinate) && coordinate >= 6 && coordinate <= 94))
    ? data.points : defaultPoints;
  const figure = data.figure || (points === defaultPoints ? 'un corazón' : 'tu constelación');
  const title = el('h3', 'game-constellation-title', data.title || 'Nuestro cielo');
  const instruction = el('p', 'game-constellation-instruction', data.instruction || 'Sigue las estrellas para revelar la figura.');
  const scene = el('div', 'game-constellation');
  const { canvas, context } = drawing(el, 'Cielo nocturno con estrellas');
  const status = statusLine(el, 'Empieza por la estrella 1 para dibujar un corazón.');
  const stars = [];
  let next = 0;
  scene.append(canvas);

  function paint() {
    const night = context.createLinearGradient(0, 0, width, height);
    night.addColorStop(0, '#142f48');
    night.addColorStop(1, '#472440');
    context.fillStyle = night;
    context.fillRect(0, 0, width, height);
    const halo = context.createRadialGradient(350, 170, 0, 350, 170, 355);
    halo.addColorStop(0, '#ba7a9c50');
    halo.addColorStop(1, '#0000');
    context.fillStyle = halo;
    context.fillRect(0, 0, width, height);
    const secondHalo = context.createRadialGradient(width * .2, height * .72, 0, width * .2, height * .72, width * .48);
    secondHalo.addColorStop(0, '#8b78c62b');
    secondHalo.addColorStop(1, '#0000');
    context.fillStyle = secondHalo;
    context.fillRect(0, 0, width, height);
    for (let index = 0; index < 58; index += 1) {
      const x = (index * 127 + 23) % width;
      const y = (index * 79 + 9) % height;
      const radius = index % 8 === 0 ? 2.1 : .8 + (index % 3) * .35;
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fillStyle = index % 8 === 0 ? '#fff8e8' : '#fff8da9c';
      context.shadowColor = '#fff1cf';
      context.shadowBlur = index % 8 === 0 ? 9 : 2;
      context.fill();
    }
    context.shadowBlur = 0;
    if (!next) return;

    context.beginPath();
    points.slice(0, next).forEach(([x, y], index) => {
      if (index === 0) context.moveTo(x * width / 100, y * height / 100);
      else context.lineTo(x * width / 100, y * height / 100);
    });
    const complete = next === points.length && data.closed !== false;
    if (complete) {
      context.closePath();
      context.fillStyle = '#f3a5c329';
      context.fill();
    }
    context.strokeStyle = '#ffe4a1';
    context.lineWidth = 3.5;
    context.lineJoin = 'round';
    context.lineCap = 'round';
    context.shadowColor = '#f4c177';
    context.shadowBlur = complete ? 24 : 16;
    context.stroke();
    context.shadowBlur = 0;
  }

  points.forEach(([x, y], index) => {
    const point = button(String(index + 1), () => {
      if (index !== next) {
        if (next !== points.length) status.textContent = 'Sigue con la estrella ' + (next + 1) + '.';
        return;
      }
      next += 1;
      point.classList.add('star-connected');
      point.setAttribute('aria-pressed', 'true');
      stars.forEach((star, position) => {
        if (position === next) star.setAttribute('aria-current', 'step');
        else star.removeAttribute('aria-current');
      });
      paint();
      status.textContent = next === points.length
        ? 'Dibujaste ' + figure + '.' + (data.message ? ' ' + data.message : '')
        : 'Sigue con la estrella ' + (next + 1) + '.';
    }, 'game-star');
    point.style.left = x + '%';
    point.style.top = y + '%';
    point.style.setProperty('--star-delay', index * .13 + 's');
    point.setAttribute('aria-label', 'Estrella ' + (index + 1));
    point.setAttribute('aria-pressed', 'false');
    scene.append(point);
    stars.push(point);
  });

  const reset = button('Reiniciar', () => {
    next = 0;
    stars.forEach((point) => {
      point.classList.remove('star-connected');
      point.setAttribute('aria-pressed', 'false');
      point.removeAttribute('aria-current');
    });
    status.textContent = 'Empieza por la estrella 1 para dibujar un corazón.';
    stars[0]?.setAttribute('aria-current', 'step');
    paint();
  });
  stars[0]?.setAttribute('aria-current', 'step');
  paint();
  const actions = el('div', 'game-actions');
  actions.append(reset);
  mount.append(title, instruction, scene, status, actions);
}

function tree(mount, data, { el, button, day }) {
  const { canvas, context } = drawing(el, 'Árbol de Navidad para decorar');
  canvas.classList.add('game-movable-canvas');
  canvas.classList.add('game-tree-canvas');
  const title = el('h3', 'game-tree-title', data.title || 'Un arbolito para nosotros');
  const instructions = el('p', 'game-tree-instructions', data.instruction || 'Elige un adorno y colócalo sobre el árbol.');
  const marks = [
    { label: 'Esfera cereza', color: '#e95a71', shape: 'circle', symbol: '●' },
    { label: 'Estrella dorada', color: '#ffdc7e', shape: 'star', symbol: '★' },
    { label: 'Cristal azul', color: '#79c6ec', shape: 'diamond', symbol: '◆' },
    { label: 'Esfera perla', color: '#f5ead4', shape: 'circle', symbol: '●' },
    { label: 'Corazón rosa', color: '#f178a5', shape: 'heart', symbol: '♥' },
    { label: 'Esfera verde', color: '#8fd4a4', shape: 'circle', symbol: '●' },
  ];
  const spots = [[320, 63], [268, 166], [353, 143], [330, 205], [390, 229], [249, 239], [304, 284], [369, 296], [213, 293], [278, 329], [415, 333], [338, 330]];
  const status = statusLine(el, 'Toca un adorno para colocarlo al instante. Luego arrástralo para moverlo.');

  function paint(items) {
    const sky = context.createLinearGradient(0, 0, width, height);
    sky.addColorStop(0, '#111d35');
    sky.addColorStop(.52, '#243b4c');
    sky.addColorStop(1, '#3a4a58');
    context.fillStyle = sky;
    context.fillRect(0, 0, width, height);
    const aurora = context.createRadialGradient(320, 206, 0, 320, 206, 290);
    aurora.addColorStop(0, '#91b8a526');
    aurora.addColorStop(1, '#91b8a500');
    context.fillStyle = aurora;
    context.fillRect(0, 0, width, height);

    const moonGlow = context.createRadialGradient(526, 77, 7, 526, 77, 63);
    moonGlow.addColorStop(0, '#ffe4a96e');
    moonGlow.addColorStop(1, '#ffe4a900');
    context.fillStyle = moonGlow;
    context.fillRect(460, 11, 132, 132);
    context.beginPath();
    context.arc(526, 77, 27, 0, Math.PI * 2);
    context.fillStyle = '#f6e2b7';
    context.shadowColor = '#ffe9bb';
    context.shadowBlur = 20;
    context.fill();
    context.shadowBlur = 0;
    context.fillStyle = '#d8c69f';
    [[518, 68, 5], [535, 82, 4], [522, 89, 3]].forEach(([x, y, radius]) => {
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
    });

    for (let index = 0; index < 55; index += 1) {
      const x = (index * 97 + 23) % width;
      const y = (index * 79 + 9) % 246;
      if (index % 11 === 0) {
        context.save();
        context.shadowColor = '#fff4d0';
        context.shadowBlur = 9;
        star(context, x, y, index % 22 === 0 ? 6 : 4, '#fff2d1');
        context.restore();
        continue;
      }
      context.fillStyle = index % 3 ? '#eef4e988' : '#fff8d3d9';
      context.beginPath();
      context.arc(x, y, index % 3 + .8, 0, Math.PI * 2);
      context.fill();
    }

    context.fillStyle = '#d7e4de';
    context.beginPath();
    context.ellipse(width / 2, height + 4, width * .7, 65, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#e6eee8';
    context.beginPath();
    context.ellipse(320, 392, 208, 21, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#894a3c';
    context.fillRect(304, 365, 32, 27);
    const branches = [[320, 173, 166, 370, '#214a3f'], [320, 117, 199, 301, '#28634f'], [320, 56, 234, 227, '#37795e']];
    branches.forEach(([middle, top, left, bottom, color]) => {
      context.beginPath();
      context.moveTo(middle, top);
      context.quadraticCurveTo(middle + 30, bottom - 66, width - left, bottom);
      context.quadraticCurveTo(middle, bottom + 18, left, bottom);
      context.quadraticCurveTo(middle - 30, bottom - 66, middle, top);
      context.fillStyle = color;
      context.fill();
      context.beginPath();
      context.moveTo(middle, top + 11);
      context.quadraticCurveTo(middle + 8, bottom - 74, width - left - 12, bottom - 15);
      context.strokeStyle = '#d3ead02b';
      context.lineWidth = 2;
      context.stroke();
    });

    items.forEach(({ x, y, mark }) => treeDecoration(context, x, y, mark));
  }

  function treeArea(point) {
    const halfSpread = Math.min(154, (point.y - 44) * .5 + 24);
    return point.y >= 44 && point.y <= 372 && Math.abs(point.x - 320) <= halfSpread;
  }

  const selection = movableArtwork(canvas, marks, (index) => {
    const [x, y] = spots[index % spots.length];
    return { x: x + 12 * Math.floor(index / spots.length), y };
  }, paint, treeArea, (_ornament, count) => {
    status.textContent = `Adorno colocado (${count}). Puedes arrastrarlo para moverlo.`;
  });
  const palette = treeOrnamentControls(el, button, marks, selection, status);
  const actions = el('div', 'game-actions game-tree-actions');
  actions.append(
    button('Guardar arbolito', () => saveImage(canvas, 'arbol-casilla-' + day + '.png')),
    button('Quitar adornos', () => {
      selection.reset();
      status.textContent = 'Quité los adornos. Toca la paleta para decorar otra vez.';
    }),
  );
  paint([]);
  mount.append(title, instructions, canvas, palette, status, actions);
}

function postcard(mount, data, { el, button, day }) {
  const { canvas, context } = drawing(el, 'Postal para personalizar');
  canvas.classList.add('game-movable-canvas');
  const marks = [
    { label: 'Estrella', color: '#e1a944', shape: 'star' },
    { label: 'Sello rosa', color: '#bf586d', shape: 'circle' },
    { label: 'Broche verde', color: '#4c8575', shape: 'diamond' },
    { label: 'Corazón', color: '#d75e78', shape: 'heart' },
  ];
  const backgrounds = [
    { label: 'Rosa', color: '#f6d9dc' },
    { label: 'Crema', color: '#f9efd9' },
    { label: 'Menta', color: '#d9ebe2' },
    { label: 'Lavanda', color: '#e4ddef' },
  ];
  const controls = el('div', 'game-postcard-controls');
  const backgroundLabel = el('label', 'game-field', 'Fondo');
  const background = el('select', 'game-input');
  const textLabel = el('label', 'game-field', 'Tu mensaje');
  const text = el('input', 'game-input');
  text.type = 'text';
  text.placeholder = 'Escribe tu dedicatoria';
  text.value = typeof data.text === 'string' ? data.text.slice(0, 84) : '';
  text.maxLength = 84;
  backgrounds.forEach(({ label }, index) => {
    const option = el('option', '', label);
    option.value = String(index);
    background.append(option);
  });
  backgroundLabel.append(background);
  textLabel.append(text);
  controls.append(backgroundLabel, textLabel);
  const status = statusLine(el, 'Toca la postal para poner una pegatina y arrástrala para moverla.');
  let placedItems = [];

  function paint(items = placedItems) {
    placedItems = items;
    context.fillStyle = backgrounds[Number(background.value)].color;
    context.fillRect(0, 0, width, height);

    const paperGlow = context.createRadialGradient(170, 100, 4, 320, 210, 510);
    paperGlow.addColorStop(0, '#ffffff4a');
    paperGlow.addColorStop(1, '#6d3a3a12');
    context.fillStyle = paperGlow;
    context.fillRect(0, 0, width, height);

    context.save();
    context.shadowColor = '#63384b30';
    context.shadowBlur = 18;
    context.shadowOffsetY = 8;
    context.fillStyle = '#fffaf2a6';
    roundedPath(context, 20, 19, width - 40, height - 38, 18);
    context.fill();
    context.restore();

    context.lineWidth = 2;
    context.strokeStyle = '#82394f68';
    roundedPath(context, 21, 20, width - 42, height - 40, 17);
    context.stroke();
    context.lineWidth = 1;
    context.strokeStyle = '#fffdf4b8';
    roundedPath(context, 29, 28, width - 58, height - 56, 12);
    context.stroke();

    for (let index = 0; index < 76; index += 1) {
      const x = (index * 137 + 43) % (width - 64) + 32;
      const y = (index * 83 + 17) % (height - 58) + 29;
      context.fillStyle = index % 2 ? '#7544580a' : '#ffffff24';
      context.beginPath();
      context.arc(x, y, index % 4 === 0 ? 1.25 : .7, 0, Math.PI * 2);
      context.fill();
    }

    context.fillStyle = '#773c52';
    context.font = '600 14px "DM Sans", sans-serif';
    context.textAlign = 'left';
    context.textBaseline = 'alphabetic';
    context.fillText('UN MENSAJE PARA TI', 55, 61);
    context.strokeStyle = '#a66c7b75';
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(55, 74);
    context.lineTo(414, 74);
    context.stroke();

    context.save();
    context.translate(530, 76);
    context.rotate(.045);
    context.setLineDash([3, 3]);
    context.lineWidth = 1.5;
    context.strokeStyle = '#884d617f';
    roundedPath(context, -42, -33, 84, 80, 7);
    context.stroke();
    context.setLineDash([]);
    context.fillStyle = '#8a405c';
    context.beginPath();
    context.moveTo(0, 9);
    context.bezierCurveTo(-4, 5, -17, -4, -15, -12);
    context.bezierCurveTo(-13, -20, -3, -19, 0, -11);
    context.bezierCurveTo(4, -20, 15, -18, 15, -11);
    context.bezierCurveTo(15, -3, 5, 6, 0, 9);
    context.fill();
    context.font = '600 9px "DM Sans", sans-serif';
    context.textAlign = 'center';
    context.fillStyle = '#754157';
    context.fillText('PARA TI', 0, 35);
    context.restore();

    context.save();
    context.strokeStyle = '#9b617044';
    context.lineWidth = 2;
    for (let line = 0; line < 3; line += 1) {
      context.beginPath();
      context.moveTo(466, 43 + line * 8);
      context.bezierCurveTo(478, 37 + line * 8, 490, 49 + line * 8, 502, 43 + line * 8);
      context.stroke();
    }
    context.restore();

    context.font = 'italic 31px Georgia, serif';
    context.textBaseline = 'middle';
    context.textAlign = 'center';
    context.fillStyle = '#783047';

    const words = text.value.trim().split(/\s+/);
    const lines = [];
    let activeLine = '';
    words.forEach((word) => {
      const possibleLine = [activeLine, word].filter(Boolean).join(' ');
      if (activeLine && context.measureText(possibleLine).width > width * .7) {
        lines.push(activeLine);
        activeLine = word;
      } else {
        activeLine = possibleLine;
      }
    });
    if (activeLine) lines.push(activeLine);
    lines.forEach((line, index) => context.fillText(line, 286, 218 + 43 * (index - (lines.length - 1) / 2), width * .7));

    context.fillStyle = '#96596d';
    context.font = 'italic 14px Georgia, serif';
    context.textAlign = 'left';
    context.fillText('Con cariño,', 57, 357);
    context.strokeStyle = '#a66c7b60';
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(55, 369);
    context.lineTo(252, 369);
    context.stroke();

    items.forEach(({ x, y, mark }) => lineDecoration(context, x, y, mark));
  }

  const selection = movableArtwork(canvas, marks, (index) => ({
    x: 73 + (index % 7) * 81,
    y: index % 14 < 7 ? 79 : 342,
  }), paint);
  background.addEventListener('change', () => paint());
  text.addEventListener('input', () => paint());
  const actions = el('div', 'game-actions');
  actions.append(
    button('Poner pegatina', () => {
      status.textContent = selection.place() ? 'Pegatina colocada.' : 'La postal ya tiene muchas pegatinas.';
    }),
    button('Descargar postal', () => saveImage(canvas, 'postal-casilla-' + day + '.png')),
  );
  paint();
  mount.append(controls, canvas, markerControls(el, button, marks, selection), status, actions);
}

function reflection(mount, data, { el, button, day }) {
  const panel = el('section', 'game-reflection');
  const heading = el('div', 'game-reflection-heading');
  const heart = el('span', 'game-reflection-heart', '♡');
  const title = el('h3', 'game-reflection-title', data.title || 'Nuestra historia, desde tu corazón');
  const prompt = el('p', 'game-reflection-prompt', data.prompt || '¿Cómo has vivido nuestra relación? Cuéntame con toda libertad.');
  const field = el('div', 'game-reflection-label');
  const response = el('textarea', 'game-reflection-input');
  const count = el('p', 'game-reflection-count', '0 caracteres');
  const status = statusLine(el, 'Escribe cuanto quieras y guarda tu respuesta cuando estés lista.');
  const actions = el('div', 'game-actions game-reflection-actions');
  const storageKey = 'adviento-reflexion-dia-' + day;

  response.id = 'game-reflection-' + day;
  count.id = 'game-reflection-count-' + day;
  response.maxLength = 4000;
  response.placeholder = 'Escribe con calma. Quiero leerte con el corazón abierto…';
  response.setAttribute('aria-label', 'Tu respuesta sobre la relación');
  response.setAttribute('aria-describedby', count.id);
  field.htmlFor = response.id;
  field.append(response);
  heart.setAttribute('aria-hidden', 'true');
  count.setAttribute('aria-live', 'polite');
  heading.append(heart, title, prompt);

  try {
    response.value = window.localStorage.getItem(storageKey) || '';
  } catch {
    // El espacio sigue funcionando aunque el navegador no permita guardar borradores.
  }

  function updateCount() {
    const characters = response.value.length;
    const words = response.value.trim() ? response.value.trim().split(/\s+/).length : 0;
    count.textContent = words + (words === 1 ? ' palabra' : ' palabras') + ' · ' + characters + ' / 4000 caracteres';
  }

  function wrapNoteText(context, value, maxWidth) {
    return value.split(/\r?\n/).flatMap((paragraph) => {
      if (!paragraph.trim()) return [''];
      const lines = [];
      let line = '';
      paragraph.trim().split(/\s+/).forEach((word) => {
        const candidate = [line, word].filter(Boolean).join(' ');
        if (line && context.measureText(candidate).width > maxWidth) {
          lines.push(line);
          line = word;
        } else {
          line = candidate;
        }
      });
      if (line) lines.push(line);
      return lines;
    });
  }

  function downloadNoteImage() {
    const note = document.createElement('canvas');
    note.width = 1100;
    const context = note.getContext('2d');
    context.font = 'italic 27px Georgia, serif';
    const promptLines = wrapNoteText(context, prompt.textContent, 870);
    context.font = '31px Georgia, serif';
    const answerLines = wrapNoteText(context, response.value.trim().replace(/\s+/g, ' '), 870);
    const answerTop = 355 + promptLines.length * 42 + 52;
    const noteHeight = Math.max(1180, answerTop + Math.max(answerLines.length, 1) * 54 + 190);
    note.height = noteHeight;

    const paper = context.createLinearGradient(0, 0, note.width, note.height);
    paper.addColorStop(0, '#f3e4df');
    paper.addColorStop(1, '#ead7dc');
    context.fillStyle = paper;
    context.fillRect(0, 0, note.width, note.height);
    const glow = context.createRadialGradient(270, 160, 10, 550, 420, 800);
    glow.addColorStop(0, '#fff8edb5');
    glow.addColorStop(1, '#fff8ed00');
    context.fillStyle = glow;
    context.fillRect(0, 0, note.width, note.height);

    context.save();
    context.shadowColor = '#5e34432e';
    context.shadowBlur = 28;
    context.shadowOffsetY = 12;
    context.fillStyle = '#fffaf3';
    roundedPath(context, 54, 46, 992, note.height - 92, 28);
    context.fill();
    context.restore();

    context.lineWidth = 2;
    context.strokeStyle = '#c9949d';
    roundedPath(context, 72, 64, 956, note.height - 128, 20);
    context.stroke();
    context.lineWidth = 1;
    context.strokeStyle = '#e7cbd0';
    roundedPath(context, 84, 76, 932, note.height - 152, 15);
    context.stroke();

    context.textAlign = 'center';
    context.fillStyle = '#a44f68';
    context.font = '58px Georgia, serif';
    context.fillText('♡', 550, 158);
    context.fillStyle = '#763c52';
    context.font = '600 38px Georgia, serif';
    context.fillText(title.textContent, 550, 224, 870);
    context.fillStyle = '#a67581';
    context.font = '600 14px sans-serif';
    context.fillText('LO QUE SIENTO, CON MIS PROPIAS PALABRAS', 550, 270);

    context.textAlign = 'left';
    context.fillStyle = '#795461';
    context.font = 'italic 27px Georgia, serif';
    promptLines.forEach((line, index) => context.fillText(line, 128, 336 + index * 42, 870));
    const dividerY = 355 + promptLines.length * 42 + 20;
    context.strokeStyle = '#d9b9bd';
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(128, dividerY);
    context.lineTo(972, dividerY);
    context.stroke();

    context.fillStyle = '#493443';
    context.font = '31px Georgia, serif';
    answerLines.forEach((line, index) => {
      if (line) context.fillText(line, 128, answerTop + index * 54, 870);
    });
    context.textAlign = 'center';
    context.fillStyle = '#a44f68';
    context.font = '36px Georgia, serif';
    context.fillText('♡', 550, note.height - 105);

    const link = el('a');
    link.href = note.toDataURL('image/png');
    link.download = 'mi-nota-casilla-' + day + '.png';
    link.click();
  }

  response.addEventListener('input', updateCount);
  actions.append(
    button('Guardar mi respuesta', () => {
      if (!response.value.trim()) {
        status.textContent = 'Escribe algo primero y luego podrás guardar tu respuesta.';
        response.focus();
        return;
      }
      try {
        window.localStorage.setItem(storageKey, response.value);
        status.textContent = 'Tu respuesta quedó guardada en este navegador.';
      } catch {
        status.textContent = 'No se pudo guardar aquí. Puedes descargar tu respuesta para conservarla.';
      }
    }),
    button('Descargar nota con mi texto', () => {
      if (!response.value.trim()) {
        status.textContent = 'Escribe algo primero y luego podrás descargarlo.';
        response.focus();
        return;
      }
      downloadNoteImage();
      status.textContent = 'Preparé una imagen de la nota con la pregunta y tu respuesta.';
    }),
  );

  updateCount();
  panel.append(heading, field, count, status, actions);
  mount.append(panel);
}

function puzzlePicture(el) {
  const { canvas, context } = drawing(el, '');
  const sky = context.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#634563');
  sky.addColorStop(1, '#c2757e');
  context.fillStyle = sky;
  context.fillRect(0, 0, width, height);
  context.fillStyle = '#ffecb1';
  context.beginPath();
  context.arc(133, 106, 52, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#fff2d5';
  for (let index = 0; index < 22; index += 1) {
    context.fillRect((index * 97 + 130) % width, (index * 67 + 22) % 205, 3, 3);
  }
  [[238, 275, 57, '#427579'], [489, 290, 81, '#315257'], [45, 324, 133, '#6b9590']].forEach(([x, y, rise, color]) => {
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(-35, height);
    context.quadraticCurveTo(x, y - rise, width + 35, y + 40);
    context.lineTo(width + 35, height);
    context.fill();
  });
  context.fillStyle = '#fff4dd';
  context.beginPath();
  context.ellipse(477, 351, 244, 52, -.1, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#663f53';
  context.fillRect(458, 304, 81, 58);
  context.beginPath();
  context.moveTo(442, 312);
  context.lineTo(499, 266);
  context.lineTo(553, 312);
  context.fill();
  context.fillStyle = '#ffde89';
  context.fillRect(478, 321, 15, 18);
  context.fillRect(509, 321, 15, 18);
  return canvas.toDataURL('image/png');
}

function puzzle(mount, data, { el, button }) {
  const image = typeof data.image === 'string' && data.image.trim() ? data.image : puzzlePicture(el);
  const columns = 4;
  const rows = 3;
  const tileCount = columns * rows;
  const title = data.title ? el('h3', 'game-puzzle-title', data.title) : null;
  const instructions = data.instruction ? el('p', 'game-puzzle-instructions', data.instruction) : null;
  const status = statusLine(el, 'Toca dos piezas para intercambiarlas.');
  const board = el('div', 'game-puzzle');
  board.setAttribute('aria-label', 'Rompecabezas de doce piezas. ' + (data.alt || 'Ordena la imagen por filas.'));
  const controls = el('div', 'game-actions');
  const sourceImage = new Image();
  sourceImage.addEventListener('load', () => {
    if (sourceImage.naturalWidth && sourceImage.naturalHeight) {
      board.style.aspectRatio = sourceImage.naturalWidth + ' / ' + sourceImage.naturalHeight;
    }
  }, { once: true });
  sourceImage.src = image;
  let tiles = [7, 0, 10, 3, 5, 11, 1, 9, 4, 2, 8, 6];
  let selected = null;

  function paint() {
    board.childNodes.forEach((tile, index) => {
      const piece = tiles[index];
      const x = (piece % columns) / (columns - 1) * 100;
      const y = Math.floor(piece / columns) / (rows - 1) * 100;
      tile.style.backgroundPosition = x + '% ' + y + '%';
      tile.setAttribute('aria-label', 'Pieza ' + (piece + 1) + ', posición ' + (index + 1));
      tile.setAttribute('aria-pressed', String(selected === index));
    });
  }

  for (let index = 0; index < tileCount; index += 1) {
    const tile = button('', () => {
      if (tiles.every((piece, position) => piece === position)) return;
      if (selected === null || selected === index) {
        selected = selected === index ? null : index;
        status.textContent = selected === null ? 'Toca dos piezas para intercambiarlas.' : 'Elige otra pieza para intercambiar.';
      } else {
        [tiles[selected], tiles[index]] = [tiles[index], tiles[selected]];
        selected = null;
        status.textContent = tiles.every((piece, position) => piece === position)
          ? '¡Rompecabezas completo!' + (data.message ? ' ' + data.message : '')
          : 'Toca dos piezas para intercambiarlas.';
      }
      paint();
    }, 'game-puzzle-tile');
    tile.style.backgroundImage = 'url(' + JSON.stringify(image) + ')';
    board.append(tile);
  }

  controls.append(button('Mezclar', () => {
    const order = Array.from({ length: tileCount }, (_, index) => index);
    for (let index = order.length - 1; index > 0; index -= 1) {
      const position = Math.floor(Math.random() * (index + 1));
      [order[index], order[position]] = [order[position], order[index]];
    }
    if (order.every((piece, index) => piece === index)) [order[0], order[1]] = [order[1], order[0]];
    tiles = order;
    selected = null;
    status.textContent = 'Piezas mezcladas. Toca dos para intercambiarlas.';
    paint();
  }));
  paint();
  mount.append(...[title, instructions, board, status, controls].filter(Boolean));
}

function displayCase(mount, data, { el, button, signal }) {
  const defaults = [
    {
      icon: '🎸',
      label: 'Guitarra',
      image: 'fotos/guitarra-silueta.jpg',
      audio: 'fotos/cosas-imposibles.mp3',
    },
    {
      icon: '🍔',
      label: 'Hamburguesa',
      voucher: {
        theme: 'burger',
        kicker: 'VALE DE REGALO',
        title: 'McDonald’s',
        detail: 'Una comida o un pedido. Tú eliges; yo invito.',
        footer: 'TU ANTOJO, YO INVITO',
        mark: 'M',
        stub: 'VALE 01',
      },
    },
    {
      icon: '🎬',
      label: 'Película',
      voucher: {
        theme: 'movie',
        kicker: 'ENTRADA ESPECIAL',
        title: 'Noche de cine',
        detail: 'La película la eliges tú. Crispetas y mi compañía incluidas.',
        footer: 'VÁLIDO PARA UNA NOCHE DE CINE',
        stub: 'VALE 02',
      },
    },
  ];
  const suppliedItems = Array.isArray(data.items) ? data.items.filter((item) => item && item.label) : [];
  const items = suppliedItems.length ? suppliedItems : defaults;
  const shelf = el('div', 'game-display');
  const detail = el('div', 'game-display-detail', 'Elige un objeto de la vitrina.');
  detail.setAttribute('role', 'status');
  let activePlayer;

  function stopAudio() {
    if (!activePlayer) return;
    activePlayer.pause();
    activePlayer.removeAttribute('src');
    activePlayer.load();
    activePlayer = undefined;
  }

  signal.addEventListener('abort', stopAudio, { once: true });

  function createVoucher(item) {
    const card = el('article', 'game-voucher game-voucher-' + item.voucher.theme);
    const main = el('div', 'game-voucher-main');
    const kicker = el('span', 'game-voucher-kicker', item.voucher.kicker);
    const title = el('h3', 'game-voucher-title', item.voucher.title);
    const copy = el('p', 'game-voucher-copy', item.voucher.detail);
    const footer = el('span', 'game-voucher-footer', item.voucher.footer || 'UN REGALO PARA TI');
    const stub = el('div', 'game-voucher-stub');
    const icon = el('span', 'game-voucher-icon', item.voucher.mark || item.icon);
    const code = el('span', 'game-voucher-code', item.voucher.stub);
    icon.setAttribute('aria-hidden', 'true');
    main.append(kicker, title, copy, footer);
    stub.append(icon, code);
    card.append(main, stub);
    return card;
  }

  const choices = items.map((item, index) => {
    const control = button('', () => {
      stopAudio();
      choices.forEach((choice, position) => choice.setAttribute('aria-pressed', String(index === position)));
      detail.replaceChildren();
      detail.classList.toggle('game-display-watermark', Boolean(item.image));
      detail.style.removeProperty('--game-display-watermark-image');

      if (item.voucher) {
        detail.append(createVoucher(item));
      } else if (item.image) {
        const imageUrl = new URL(item.image, document.baseURI).href;
        detail.style.setProperty('--game-display-watermark-image', `url("${imageUrl}")`);
        if (item.detail) detail.append(el('p', '', item.detail));
      } else {
        detail.append(el('p', '', item.detail || 'Espacio para el recuerdo de este objeto.'));
      }

      if (item.audio) {
        const player = new Audio(item.audio);
        player.preload = 'auto';
        activePlayer = player;
        player.play().catch(() => {});
      } else if (item.image) {
        detail.append(el('p', 'game-display-audio-hint', 'Pronto habrá una canción para escuchar aquí.'));
      }
    }, 'game-miniature');
    control.setAttribute('aria-pressed', 'false');
    control.setAttribute('aria-label', item.label);
    const icon = el('span', 'game-miniature-icon', item.icon || '✦');
    icon.setAttribute('aria-hidden', 'true');
    control.append(icon);
    shelf.append(control);
    return control;
  });
  mount.append(shelf, detail);
}

export const juegos = {
  constelacion: constellation,
  arbol: tree,
  postal: postcard,
  reflexion: reflection,
  rompecabezas: puzzle,
  vitrina: displayCase,
};
