function renderNieve(mount, data, { el, button, signal }) {
  const panel = el('section', 'experience-panel experience-nieve');
  const stage = el('div', 'experience-globe-stage');
  const ornament = el('div', 'experience-globe-ornament');
  const globe = el('div', 'experience-globe');
  const hills = el('div', 'experience-globe-hills');
  const cabin = el('span', 'experience-globe-cabin');
  const snow = el('div', 'experience-flakes');
  const base = el('div', 'experience-globe-base');
  const heading = el('h3', 'experience-title', 'Bola de nieve');
  const tip = el('p', 'experience-note experience-globe-tip', 'Muévela de lado a lado o pulsa el botón.');
  const message = el('p', 'experience-note', data.text);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let sway;
  let drag;

  const flakes = Array.from({ length: 36 }, (_, index) => {
    const flake = el('i');
    flake.style.left = (16 + (index * 37) % 68) + '%';
    flake.style.top = (72 + (index * 7) % 24) + '%';
    flake.style.setProperty('--flake-size', (2 + index % 4) + 'px');
    snow.append(flake);
    return flake;
  });

  if (!data.image) globe.setAttribute('aria-hidden', 'true');
  snow.setAttribute('aria-hidden', 'true');
  base.setAttribute('aria-hidden', 'true');
  hills.append(cabin);
  globe.append(hills, snow);
  if (data.image) {
    const photo = el('img', 'experience-globe-photo');
    photo.src = data.image;
    photo.alt = data.alt || '';
    globe.prepend(photo);
  }

  function stopSnow() {
    flakes.forEach(flake => flake.getAnimations().forEach(animation => animation.cancel()));
  }

  function stirSnow(direction, strength) {
    globe.classList.add('is-lit');
    message.hidden = !data.text;
    stopSnow();

    const gentleMotion = reducedMotion.matches;
    const size = globe.clientWidth;
    flakes.forEach((flake, index) => {
      const lift = size * (.2 + (index * 13 % 47) / 100) * strength;
      const drift = size * ((index * 17 % 63) - 31) / 120;
      const push = size * .16 * strength * direction;
      const path = gentleMotion
        ? [
            [drift * .45, -lift, 0, 0],
            [drift * .5, -lift + size * .025, .95, .23],
            [drift * .55 + push * .12, -lift + size * .08, .85, .68],
            [drift * .6 + push * .18, -lift + size * .13, 0, 1]
          ]
        : [
            [0, 0, 0, 0],
            [push + drift * .4, -lift, .95, .29],
            [drift, -lift * .57, .9, .67],
            [drift * .65, size * .11, 0, 1]
          ];
      flake.animate(
        path.map(([x, y, opacity, offset]) => ({
          transform: 'translate(' + x + 'px, ' + y + 'px)',
          opacity,
          offset
        })),
        { duration: 1900 + (index % 7) * 165, delay: (index * 13) % 280 }
      );
    });
  }

  function shake(direction = 1, strength = 1, startAngle = 0) {
    sway?.cancel();
    if (!reducedMotion.matches) {
      const tilt = strength * direction;
      sway = ornament.animate(
        [startAngle, tilt * 10, tilt * -8, tilt * 4, tilt * -2, 0]
          .map(angle => ({ transform: 'rotate(' + angle + 'deg)' })),
        { duration: 680, easing: 'ease-out' }
      );
    }
    stirSnow(direction, strength);
  }

  stage.addEventListener('pointerdown', event => {
    if (drag || !event.isPrimary || event.button !== 0) return;
    sway?.cancel();
    drag = { id: event.pointerId, start: event.clientX, last: event.clientX, travel: 0, angle: 0, direction: 1, stirred: false };
    stage.setPointerCapture(event.pointerId);
    stage.classList.add('is-dragging');
  }, { signal });

  stage.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const step = event.clientX - drag.last;
    drag.travel += Math.abs(step);
    drag.last = event.clientX;
    if (step) drag.direction = Math.sign(step);
    const maxTilt = reducedMotion.matches ? 5 : 13;
    drag.angle = Math.max(-maxTilt, Math.min(maxTilt, (event.clientX - drag.start) / 4));
    ornament.style.setProperty('--globe-tilt', drag.angle + 'deg');
    if (!drag.stirred && drag.travel >= 18) {
      drag.stirred = true;
      stirSnow(drag.direction, .9);
    }
  }, { signal });

  function finishDrag(event) {
    if (drag?.id !== event.pointerId) return;
    const { direction, travel, angle } = drag;
    drag = undefined;
    ornament.style.removeProperty('--globe-tilt');
    stage.classList.remove('is-dragging');
    if (event.type === 'pointerup') shake(direction, Math.min(1.3, .78 + travel / 180), angle);
  }

  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    stage.addEventListener(type, finishDrag, { signal });
  }
  signal.addEventListener('abort', () => {
    sway?.cancel();
    stopSnow();
  }, { once: true });

  message.hidden = true;
  ornament.append(globe, base);
  stage.append(ornament);
  panel.append(heading, stage, tip, button('Agitar la esfera', () => shake()), message);
  mount.append(panel);
}

function renderLuces(mount, data, { el, button, signal }) {
  const panel = el('section', 'experience-panel experience-luces');
  const garland = el('div', 'experience-garland');
  const display = el('p', 'experience-lights-display', data.figure || '✦');
  const instructions = el('p', 'experience-note', 'Toca cada bombillo para encender la guirnalda.');
  const status = el('p', 'experience-note', '0 de 7 luces encendidas.');
  const burst = el('span', 'experience-light-burst');
  const colors = ['#e9969b', '#fbd18c', '#98d9c6', '#ed9cba', '#f9d99e', '#93d0bd', '#e9969b'];
  const cordDrops = ['-.56rem', '-.25rem', '-.1rem', '-.07rem', '-.1rem', '-.25rem', '-.56rem'];
  const sparkleColors = ['#fff1c2', '#f3b8c4', '#c8e9d8', '#e0c9f0'];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const celebrationAnimations = [];
  let lit = 0;

  burst.setAttribute('aria-hidden', 'true');
  for (let index = 0; index < 12; index += 1) {
    const angle = index * Math.PI / 6;
    const distance = 34 + (index % 2) * 18;
    const sparkle = el('i', '', index % 2 ? '✧' : '✦');
    sparkle.style.setProperty('--spark-x', Math.cos(angle) * distance + 'px');
    sparkle.style.setProperty('--spark-y', Math.sin(angle) * distance * .55 + 'px');
    sparkle.style.setProperty('--spark-color', sparkleColors[index % sparkleColors.length]);
    burst.append(sparkle);
  }

  function stopCelebration() {
    celebrationAnimations.forEach(animation => animation.cancel());
    celebrationAnimations.length = 0;
  }

  function celebrate() {
    stopCelebration();
    if (reducedMotion.matches) return;

    const sparkles = [...burst.children];
    sparkles.forEach((sparkle, index) => {
      const x = sparkle.style.getPropertyValue('--spark-x');
      const y = sparkle.style.getPropertyValue('--spark-y');
      celebrationAnimations.push(sparkle.animate([
        { opacity: 0, transform: 'translate(-50%, -50%) scale(.15) rotate(-20deg)' },
        { opacity: 1, transform: 'translate(-50%, -50%) scale(1.5) rotate(24deg)', offset: .16 },
        { opacity: 1, transform: 'translate(calc(-50% + ' + x + '), calc(-50% + ' + y + ')) scale(1) rotate(70deg)', offset: .55 },
        { opacity: 1, transform: 'translate(calc(-50% + ' + x + '), calc(-50% + ' + y + ')) scale(1) rotate(70deg)' }
      ], { duration: 1750, delay: index * 48, easing: 'cubic-bezier(.16,.8,.3,1)', fill: 'forwards' }));
    });
    celebrationAnimations.push(display.animate([
      { transform: 'scale(.22) rotate(-40deg)', filter: 'brightness(1)' },
      { transform: 'scale(1.7) rotate(18deg)', filter: 'brightness(2.2)', offset: .3 },
      { transform: 'scale(.9) rotate(-6deg)', filter: 'brightness(1.25)', offset: .68 },
      { transform: 'scale(1.2) rotate(4deg)', filter: 'brightness(1.6)', offset: .84 },
      { transform: 'scale(1) rotate(0)', filter: 'brightness(1)' }
    ], { duration: 1550, easing: 'cubic-bezier(.2,.75,.25,1)' }));
    celebrationAnimations.push(garland.animate([
      { filter: 'brightness(1)', transform: 'scale(1)' },
      { filter: 'brightness(1.45)', transform: 'scale(1.055)', offset: .45 },
      { filter: 'brightness(1)', transform: 'scale(1)' }
    ], { duration: 1250, easing: 'ease-out' }));
  }

  for (const [index, color] of colors.entries()) {
    const bulb = button('', () => {
      const isLit = bulb.getAttribute('aria-pressed') !== 'true';
      bulb.setAttribute('aria-pressed', String(isLit));
      bulb.setAttribute('aria-label', 'Bombillo ' + (index + 1) + (isLit ? ', encendido' : ', apagado'));
      lit += isLit ? 1 : -1;
      const complete = lit === colors.length;
      garland.classList.toggle('is-complete', complete);
      burst.classList.toggle('is-visible', complete);
      display.classList.toggle('is-lit', complete);
      if (complete) celebrate();
      else stopCelebration();
      status.textContent = complete
        ? data.text || '¡Toda la guirnalda está encendida!'
        : lit + ' de ' + colors.length + ' luces encendidas.';
    }, 'experience-bulb');
    bulb.style.setProperty('--bulb-color', color);
    bulb.style.setProperty('--bulb-drop', cordDrops[index]);
    bulb.style.setProperty('--bulb-delay', (index * -0.19) + 's');
    bulb.setAttribute('aria-label', 'Bombillo ' + (index + 1) + ', apagado');
    bulb.setAttribute('aria-pressed', 'false');
    garland.append(bulb);
  }
  garland.append(burst);

  display.setAttribute('aria-hidden', 'true');
  status.setAttribute('role', 'status');
  panel.append(el('h3', 'experience-title', 'Luces de Navidad'), instructions, garland, display, status);
  mount.append(panel);
  signal.addEventListener('abort', stopCelebration, { once: true });
}

function renderFuegos(mount, data, { el, button, signal }) {
  const panel = el('section', 'experience-panel experience-fuegos');
  const sky = el('div', 'experience-sky');
  const status = el('p', 'experience-note', 'Toca el cielo para lanzar un fuego.');
  const finale = el('span', 'experience-firework-finale', data.figure || '♡');
  const colors = ['#ffc982', '#ff8bb4', '#b4dec3', '#c7a5ff', '#fff2b0'];
  const timers = new Set();
  let launches = 0;

  const later = (callback, delay) => {
    const timer = setTimeout(() => {
      timers.delete(timer);
      if (!signal.aborted) callback();
    }, delay);
    timers.add(timer);
    return timer;
  };

  const burstAt = (x, y, color, isEcho = false) => {
    const burst = el('span', isEcho ? 'experience-burst is-echo' : 'experience-burst');
    burst.style.left = x + '%';
    burst.style.top = y + '%';
    burst.style.setProperty('--spark-color', color);
    burst.append(el('span', 'experience-burst-ring'), el('span', 'experience-burst-core'));

    const particleCount = isEcho ? 14 : 26;
    for (let i = 0; i < particleCount; i += 1) {
      const angle = i * (Math.PI * 2 / particleCount);
      const distance = (isEcho ? 30 : 54) + (i % 4) * (isEcho ? 6 : 10);
      const spark = el('i', i % 6 === 0 ? 'experience-spark-star' : '');
      const sparkX = Math.cos(angle) * distance;
      const sparkY = Math.sin(angle) * distance;
      spark.style.setProperty('--spark-x', sparkX + 'px');
      spark.style.setProperty('--spark-y', sparkY + 'px');
      spark.style.setProperty('--spark-mid-x', sparkX * 0.78 + 'px');
      spark.style.setProperty('--spark-mid-y', sparkY * 0.78 + 'px');
      spark.style.setProperty('--spark-delay', (i % 4) * 0.025 + 's');
      spark.style.setProperty('--spark-duration', (1.05 + (i % 3) * 0.12) + 's');
      burst.append(spark);
    }

    sky.append(burst);
    later(() => burst.remove(), 1650);
  };

  const launch = event => {
    const bounds = stage.getBoundingClientRect();
    const pointerLaunch = event.detail > 0;
    const x = pointerLaunch
      ? Math.max(28, Math.min(72, (event.clientX - bounds.left) / bounds.width * 100))
      : 35 + Math.random() * 30;
    const y = pointerLaunch
      ? Math.max(42, Math.min(58, (event.clientY - bounds.top) / bounds.height * 100))
      : 42 + Math.random() * 16;
    const color = colors[launches % colors.length];
    const rocket = el('span', 'experience-rocket');
    rocket.style.left = x + '%';
    rocket.style.setProperty('--rocket-rise', Math.max(28, bounds.height * (1 - y / 100) - 12) + 'px');
    rocket.style.setProperty('--spark-color', color);
    sky.append(rocket);
    stage.classList.remove('is-launching');
    void stage.offsetWidth;
    stage.classList.add('is-launching');
    later(() => rocket.remove(), 620);
    later(() => burstAt(x, y, color), 430);
    later(() => burstAt(Math.max(28, x - 12), Math.min(72, y + 8), colors[(launches + 1) % colors.length], true), 620);
    later(() => burstAt(Math.min(72, x + 12), Math.max(42, y - 7), colors[(launches + 2) % colors.length], true), 790);
    later(() => stage.classList.remove('is-launching'), 300);

    launches += 1;
    if (launches >= 4) {
      finale.classList.add('is-visible');
      status.textContent = data.text || '¡Llegó el gran final!';
    } else {
      status.textContent = launches + ' de 4 fuegos para el gran final.';
    }
  };

  const stage = button('', launch, 'experience-firework-stage');
  stage.setAttribute('aria-label', 'Lanzar un fuego artificial');
  sky.setAttribute('aria-hidden', 'true');
  finale.setAttribute('aria-hidden', 'true');
  status.setAttribute('role', 'status');
  stage.append(sky, finale);
  panel.append(el('h3', 'experience-title', 'Fuegos artificiales'), stage, status);
  mount.append(panel);
  signal.addEventListener('abort', () => {
    timers.forEach(clearTimeout);
    timers.clear();
    sky.replaceChildren();
  }, { once: true });
}

export const escenas = { nieve: renderNieve, luces: renderLuces, fuegos: renderFuegos };
