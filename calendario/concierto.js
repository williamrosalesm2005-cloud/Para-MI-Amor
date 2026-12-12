const LOOP_SECONDS = 8;
const IMAGE_SCALE = 0.5;
const FRAME_INTERVAL = 1000 / 30;

// Coordinates refer to the original 1536 × 1024 stage artwork.
const movementAreas = [
  [355, 486, 153, 164], // Lead guitar: shoulders and torso
  [384, 360, 72, 86],   // Lead guitar: head
  [353, 624, 81, 79],   // Lead guitar: strumming hand
  [499, 553, 66, 44],   // Lead guitar: fretting hand
  [1217, 530, 151, 187],
  [1207, 412, 70, 84],
  [1185, 651, 74, 73],
  [1353, 569, 54, 49],
  [749, 472, 54, 76],
  [682, 518, 41, 66],
  [822, 510, 42, 69],
  [614, 463, 64, 34],
  [879, 454, 58, 32],
  [718, 851, 47, 89],
  [836, 881, 43, 65],
];

const drumsticks = [
  { tip: [667, 434], grip: [680, 506] },
  { tip: [797, 439], grip: [821, 504] },
];

function makeRig(width, height) {
  const pixelsInMotion = new Set();
  const regions = movementAreas.map(([x, y, rx, ry]) => {
    const centerX = x * IMAGE_SCALE;
    const centerY = y * IMAGE_SCALE;
    const radiusX = rx * IMAGE_SCALE;
    const radiusY = ry * IMAGE_SCALE;
    const pixels = [];
    const weights = [];
    for (let row = Math.max(0, Math.floor(centerY - radiusY)); row < Math.min(height, centerY + radiusY); row++) {
      for (let col = Math.max(0, Math.floor(centerX - radiusX)); col < Math.min(width, centerX + radiusX); col++) {
        const distance = ((col - centerX) / radiusX) ** 2 + ((row - centerY) / radiusY) ** 2;
        if (distance >= 1) continue;
        const pixel = row * width + col;
        pixels.push(pixel);
        weights.push(1 - distance * distance * (3 - 2 * distance));
        pixelsInMotion.add(pixel);
      }
    }
    return { pixels: Uint32Array.from(pixels), weights: Float32Array.from(weights) };
  });
  return { regions, pixelsInMotion: Uint32Array.from(pixelsInMotion) };
}

function prepareDrumsticks(pixels, width) {
  // Replace the original sticks above the hands so the moving ones can be drawn independently.
  for (const { tip, grip } of drumsticks) {
    const firstRow = Math.floor(tip[1] * IMAGE_SCALE) - 1;
    const lastRow = Math.floor(grip[1] * IMAGE_SCALE);
    for (let row = firstRow; row < lastRow; row++) {
      const progress = (row - firstRow) / (lastRow - firstRow);
      const center = Math.round((tip[0] + (grip[0] - tip[0]) * progress) * IMAGE_SCALE);
      const start = row * width + center;
      const left = pixels[start - 5];
      const right = pixels[start + 5];
      for (let offset = -4; offset <= 4; offset++) {
        pixels[start + offset] = mixColor(left, right, (offset + 5) / 10);
      }
    }
  }
}

function mixColor(left, right, amount) {
  const r = ((left & 255) * (1 - amount) + (right & 255) * amount + 0.5) | 0;
  const g = (((left >>> 8) & 255) * (1 - amount) + ((right >>> 8) & 255) * amount + 0.5) | 0;
  const b = (((left >>> 16) & 255) * (1 - amount) + ((right >>> 16) & 255) * amount + 0.5) | 0;
  return r | (g << 8) | (b << 16) | 0xff000000;
}

function swing(phase) {
  return (0.5 + Math.cos(phase) * 0.5) ** 3;
}

function getPose(turn) {
  const leftHit = swing(turn * 11);
  const rightHit = swing(turn * 11 + Math.PI);
  const guitarSway = Math.sin(turn * 2);
  const bassSway = Math.sin(turn * 2 + 1.4);
  const leftGrip = [-5 * leftHit, 23 * leftHit];
  const rightGrip = [5 * rightHit, 21 * rightHit];
  return {
    offsets: [
      [12 * guitarSway, 3 * guitarSway],
      [7 * guitarSway, 8 * Math.sin(turn * 4)],
      [2 * guitarSway + 10 * Math.sin(turn * 18), 9 * Math.cos(turn * 18)],
      [13 * Math.sin(turn * 3), -8 * Math.sin(turn * 3)],
      [14 * bassSway, 5 * bassSway],
      [8 * bassSway, 9 * Math.sin(turn * 4 + 1.1)],
      [8 * Math.sin(turn * 15), 9 * Math.cos(turn * 15)],
      [12 * Math.sin(turn * 3 + 0.8), -9 * Math.sin(turn * 3 + 0.8)],
      [6 * Math.sin(turn * 4), 8 * Math.cos(turn * 6)],
      leftGrip,
      rightGrip,
      [0, 4 * leftHit * Math.sin(turn * 22)],
      [0, 4 * rightHit * Math.sin(turn * 22)],
      [17 * Math.sin(turn * 2 + 0.4), 9 * Math.cos(turn * 3)],
      [14 * Math.cos(turn * 2 + 0.8), 10 * Math.sin(turn * 3)],
    ],
    sticks: [
      { shift: leftGrip, angle: -0.2 - 1.66 * leftHit },
      { shift: rightGrip, angle: -0.32 + 1.78 * rightHit },
    ],
  };
}

function drawSticks(context, sticks) {
  context.lineCap = 'round';
  for (const [index, { shift, angle }] of sticks.entries()) {
    const { grip } = drumsticks[index];
    const x = (grip[0] + shift[0]) * IMAGE_SCALE;
    const y = (grip[1] + shift[1]) * IMAGE_SCALE;
    const tipX = x + 40 * Math.sin(angle);
    const tipY = y - 40 * Math.cos(angle);
    const finish = context.createLinearGradient(x, y, tipX, tipY);
    finish.addColorStop(0, '#ae735a');
    finish.addColorStop(0.4, '#e5a66d');
    finish.addColorStop(1, '#fff1cb');
    context.strokeStyle = finish;
    context.lineWidth = 1.6;
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(tipX, tipY);
    context.stroke();
  }
}

function makePerformance(canvas, image) {
  const { width, height } = canvas;
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) throw new Error('No se pudo preparar el concierto.');
  context.drawImage(image, 0, 0, width, height);
  const art = context.getImageData(0, 0, width, height);
  const source = new Uint32Array(art.data.buffer);
  prepareDrumsticks(source, width);
  const output = context.createImageData(width, height);
  const colors = new Uint32Array(output.data.buffer);
  colors.set(source);
  const rig = makeRig(width, height);
  const offsetX = new Float32Array(width * height);
  const offsetY = new Float32Array(width * height);

  return seconds => {
    const turn = seconds * 2 * Math.PI / LOOP_SECONDS;
    const { offsets, sticks } = getPose(turn);
    for (const [index, { pixels, weights }] of rig.regions.entries()) {
      const [dx, dy] = offsets[index];
      const moveX = dx * IMAGE_SCALE;
      const moveY = dy * IMAGE_SCALE;
      for (let i = 0; i < pixels.length; i++) {
        offsetX[pixels[i]] += moveX * weights[i];
        offsetY[pixels[i]] += moveY * weights[i];
      }
    }

    for (const pixel of rig.pixelsInMotion) {
      const sampleX = Math.max(0, Math.min(width - 2, pixel % width - offsetX[pixel]));
      const sampleY = Math.max(0, Math.min(height - 2, Math.floor(pixel / width) - offsetY[pixel]));
      const x = Math.floor(sampleX);
      const y = Math.floor(sampleY);
      const topLeft = y * width + x;
      const top = mixColor(source[topLeft], source[topLeft + 1], sampleX - x);
      const bottom = mixColor(source[topLeft + width], source[topLeft + width + 1], sampleX - x);
      colors[pixel] = mixColor(top, bottom, sampleY - y);
      offsetX[pixel] = 0;
      offsetY[pixel] = 0;
    }

    context.putImageData(output, 0, 0);
    drawSticks(context, sticks);
  };
}

export function prepararConcierto(dialog) {
  const canvas = dialog.querySelector('.concert-performance');
  const motion = dialog.querySelector('.concert-motion');
  const motionIcon = motion.querySelector('span');
  const chooseSong = dialog.querySelector('.concert-song');
  const status = dialog.querySelector('.concert-status');
  const audio = new Audio();
  audio.preload = 'none';
  audio.loop = true;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let prepare;
  let render;
  let frame = 0;
  let elapsed = 0;
  let lastFrame = 0;
  let playing = false;

  function animate(now) {
    if (!playing || !dialog.open) return;
    frame = requestAnimationFrame(animate);
    const delta = now - lastFrame;
    if (delta < FRAME_INTERVAL) return;
    lastFrame = now;
    elapsed = (elapsed + Math.min(delta, 100) / 1000) % LOOP_SECONDS;
    render(elapsed);
  }

  function startFrames() {
    if (!render || !playing || frame) return;
    lastFrame = performance.now();
    frame = requestAnimationFrame(animate);
  }

  function playSong() {
    if (!audio.hasAttribute('src')) return;
    const source = audio.src;
    audio.play().catch(error => {
      if (error.name !== 'AbortError' && dialog.open && audio.src === source) {
        status.textContent = 'No se pudo reproducir esta canción.';
        status.hidden = false;
      }
    });
  }

  function setPlaying(next) {
    playing = next;
    dialog.classList.toggle('concert-playing', next);
    motionIcon.textContent = next ? 'Ⅱ' : '▶';
    motion.setAttribute('aria-label', next ? 'Pausar concierto' : 'Reproducir concierto');
    if (next) {
      startFrames();
      playSong();
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
      audio.pause();
    }
  }

  function loadStage() {
    if (prepare) return prepare;
    const image = new Image();
    image.src = canvas.dataset.stage;
    prepare = image.decode().then(() => makePerformance(canvas, image)).catch(error => {
      prepare = undefined;
      throw error;
    });
    return prepare;
  }

  dialog.querySelector('.concert-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    setPlaying(false);
    if (audio.readyState > 0) audio.currentTime = 0;
  });
  motion.addEventListener('click', () => setPlaying(!playing));
  chooseSong.addEventListener('change', () => {
    status.hidden = true;
    const source = chooseSong.value;
    if (!source) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      return;
    }
    audio.src = source;
    setPlaying(true);
  });

  return () => {
    if (dialog.open) return;
    dialog.showModal();
    elapsed = 0;
    status.hidden = true;
    setPlaying(!reducedMotion.matches);
    loadStage().then(draw => {
      if (!dialog.open) return;
      render = draw;
      render(elapsed);
      startFrames();
    }).catch(() => {
      if (!dialog.open) return;
      status.textContent = 'No se pudo cargar el escenario.';
      status.hidden = false;
    });
  };
}
