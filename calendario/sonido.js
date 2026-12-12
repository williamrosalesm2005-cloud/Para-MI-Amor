function message(el, text) {
  return el('p', 'sound-message', text);
}

function audioPlayer(source, label, { el, signal }) {
  const group = el('div', 'sound-recording');
  const player = el('audio', 'sound-player');
  const error = message(el, 'El audio no se pudo cargar.');
  error.hidden = true;

  player.src = source;
  player.controls = true;
  player.preload = 'metadata';
  player.setAttribute('aria-label', label);
  player.addEventListener('error', () => { error.hidden = false; }, { signal });
  signal.addEventListener('abort', () => {
    player.pause();
    player.removeAttribute('src');
    player.load();
  }, { once: true });
  group.append(player, error);
  return { group, player };
}

function cassette(mount, data, controls) {
  const { el, button, signal } = controls;
  const shell = el('div', 'sound-cassette');
  const audio = data.audio ? audioPlayer(data.audio, 'Escuchar la nota de voz', controls) : null;
  const playback = el('span', 'sound-tape-playback');
  const icon = el('span', 'sound-tape-icon', '▶');
  const action = el('span', '', 'Escuchar');
  const face = audio ? button('', () => {
    if (!audio.player.paused) {
      audio.player.pause();
      return;
    }
    audio.player.play().catch(error => {
      if (!signal.aborted && error.name !== 'AbortError') action.textContent = 'Volver a intentar';
    });
  }, 'sound-cassette-face') : el('div', 'sound-cassette-face');
  const label = el('span', 'sound-tape-label');
  const tapeWindow = el('span', 'sound-tape-window');

  icon.setAttribute('aria-hidden', 'true');
  playback.append(icon, action);
  if (audio) label.append(playback);
  tapeWindow.setAttribute('aria-hidden', 'true');
  tapeWindow.append(el('span', 'sound-tape-reel'), el('span', 'sound-tape-reel'));
  label.append(tapeWindow);
  const head = el('span', 'sound-tape-head');
  head.setAttribute('aria-hidden', 'true');
  face.append(label, head);
  shell.append(face);

  if (audio) {
    const { group, player } = audio;
    player.controls = false;
    const showPlayback = playing => {
      shell.dataset.playing = String(playing);
      icon.textContent = playing ? 'Ⅱ' : '▶';
      action.textContent = playing ? 'Pausar' : 'Escuchar';
    };
    player.addEventListener('play', () => showPlayback(true), { signal });
    for (const event of ['pause', 'ended']) {
      player.addEventListener(event, () => showPlayback(false), { signal });
    }
    shell.append(group);
  } else {
    shell.append(message(el, 'Aquí irá tu nota de voz.'));
  }

  mount.append(shell);
}

function voicePhotoAndMessage(mount, data, el) {
  if (data.image) {
    const photo = el('img', 'advent-normal-photo');
    photo.src = data.image;
    photo.alt = data.alt || '';
    mount.append(photo);
  }

  if (data.text) mount.append(el('p', 'advent-normal-message', data.text));
}

function voiceInbox(mount, data, controls) {
  const { el, button, day, signal } = controls;
  voicePhotoAndMessage(mount, data, el);

  const shell = el('section', 'sound-voice-experience sound-voice-inbox');
  const phone = el('div', 'sound-phone');
  const speaker = el('span', 'sound-phone-speaker');
  const screen = el('div', 'sound-phone-screen');
  const statusBar = el('div', 'sound-phone-statusbar');
  const time = el('span', '', '9:41');
  const signalMarks = el('span', 'sound-phone-signal', '•••');
  const battery = el('span', 'sound-phone-battery');
  const header = el('header', 'sound-phone-header');
  const avatar = el('span', 'sound-phone-avatar', '♡');
  const contact = el('div', 'sound-phone-contact');
  const contactNote = el('span', '', 'Para ti, con amor');
  const unread = el('span', 'sound-phone-unread', '1');
  const chat = el('div', 'sound-phone-chat');
  const bubble = el('p', 'sound-phone-bubble', 'Tienes una sorpresa de voz esperando.');
  const status = el('p', 'sound-status sound-phone-status', '');
  const recording = el('div', 'sound-voice-recording sound-phone-recording');
  const recordingId = 'sound-voice-inbox-' + day;
  const homeIndicator = el('span', 'sound-phone-home-indicator');
  let player;

  speaker.setAttribute('aria-hidden', 'true');
  signalMarks.setAttribute('aria-hidden', 'true');
  battery.setAttribute('aria-hidden', 'true');
  avatar.setAttribute('aria-hidden', 'true');
  unread.setAttribute('aria-hidden', 'true');
  homeIndicator.setAttribute('aria-hidden', 'true');
  statusBar.setAttribute('aria-hidden', 'true');
  statusBar.append(time, signalMarks, battery);
  contact.append(contactNote);
  header.append(avatar, contact, unread);
  status.setAttribute('role', 'status');
  recording.id = recordingId;
  recording.hidden = true;

  if (data.audio) {
    const audio = audioPlayer(data.audio, 'Escuchar el mensaje del buzón', controls);
    player = audio.player;
    player.controls = false;
    player.removeAttribute('controls');
    recording.append(audio.group);
  } else {
    recording.append(message(el, 'Tu nota de voz estará aquí.'));
  }

  const openButton = button('', () => {
    unread.hidden = true;
    if (!player) {
      status.textContent = 'El audio todavía no está disponible.';
      return;
    }
    if (player.paused) {
      player.play().catch(() => {
        status.textContent = 'No se pudo reproducir el audio.';
        openHint.textContent = 'No se pudo reproducir';
      });
    } else {
      player.pause();
    }
  }, 'sound-phone-voice-button');
  const playIcon = el('span', 'sound-phone-play-icon', '▶');
  const waveform = el('span', 'sound-phone-waveform');
  const waveHeights = [7, 12, 18, 10, 22, 14, 8, 19, 26, 12, 18, 9, 23, 15, 7, 20, 12, 25, 16, 9, 21, 13, 18, 8];
  waveHeights.forEach((height, index) => {
    const bar = el('span', 'sound-phone-wave-bar');
    bar.style.setProperty('--wave-height', height + 'px');
    bar.style.setProperty('--wave-delay', index * 35 + 'ms');
    bar.setAttribute('aria-hidden', 'true');
    waveform.append(bar);
  });
  const voiceMeta = el('span', 'sound-phone-voice-meta');
  const openHint = el('span', '', 'Toca para escuchar');
  voiceMeta.append(openHint);
  playIcon.setAttribute('aria-hidden', 'true');
  waveform.setAttribute('aria-hidden', 'true');
  openButton.setAttribute('aria-label', 'Reproducir nota de voz');
  openButton.setAttribute('aria-controls', recordingId);
  openButton.setAttribute('aria-pressed', 'false');
  openButton.append(playIcon, waveform, voiceMeta);

  if (player) {
    player.addEventListener('play', () => {
      shell.classList.add('is-playing');
      playIcon.textContent = 'Ⅱ';
      openHint.textContent = 'Reproduciendo';
      openButton.setAttribute('aria-label', 'Pausar nota de voz');
      openButton.setAttribute('aria-pressed', 'true');
      status.textContent = 'Reproduciendo la nota de voz.';
    }, { signal });
    player.addEventListener('pause', () => {
      shell.classList.remove('is-playing');
      playIcon.textContent = '▶';
      openHint.textContent = player.currentTime > 0 ? 'Toca para continuar' : 'Toca para escuchar';
      openButton.setAttribute('aria-label', 'Reproducir nota de voz');
      openButton.setAttribute('aria-pressed', 'false');
      status.textContent = 'Audio en pausa.';
    }, { signal });
    player.addEventListener('ended', () => {
      shell.classList.remove('is-playing');
      playIcon.textContent = '▶';
      openHint.textContent = 'Toca para volver a escuchar';
      openButton.setAttribute('aria-label', 'Volver a reproducir la nota de voz');
      openButton.setAttribute('aria-pressed', 'false');
      status.textContent = 'La nota de voz terminó.';
    }, { signal });
    player.addEventListener('error', () => {
      openHint.textContent = 'No se pudo cargar el audio';
      status.textContent = 'No se pudo cargar el audio.';
    }, { signal });
  }

  chat.append(bubble, status, openButton, recording);
  screen.append(statusBar, header, chat, homeIndicator);
  phone.append(speaker, screen);
  shell.append(phone);
  mount.append(shell);
}

function voiceCall(mount, data, controls) {
  const { el, button, signal } = controls;
  voicePhotoAndMessage(mount, data, el);

  const shell = el('section', 'sound-voice-experience sound-voice-call');
  const art = el('div', 'sound-voice-art', '☎');
  const status = el('p', 'sound-status', 'Tienes una llamada especial.');
  const audio = data.audio ? audioPlayer(data.audio, 'Escuchar la llamada especial', controls) : null;
  const player = audio?.player;

  art.setAttribute('aria-hidden', 'true');
  status.setAttribute('role', 'status');

  if (audio) {
    player.controls = false;
    audio.group.hidden = true;
    shell.append(audio.group);
    player.addEventListener('play', () => shell.classList.add('is-playing'), { signal });
    for (const event of ['pause', 'ended']) {
      player.addEventListener(event, () => shell.classList.remove('is-playing'), { signal });
    }
  }

  const callButton = button('Contestar la llamada', async () => {
    const answered = !shell.classList.contains('is-active');
    shell.classList.toggle('is-active', answered);
    callButton.textContent = answered ? 'Finalizar la llamada' : 'Contestar la llamada';
    if (!answered) {
      player?.pause();
      status.textContent = 'Llamada finalizada.';
      return;
    }

    status.textContent = data.audio
      ? 'Llamada conectada. Reproduciendo tu mensaje.'
      : 'Llamada conectada. Falta agregar el audio de voz.';
    if (player) {
      try {
        player.currentTime = 0;
        await player.play();
      } catch (error) {
        if (error.name !== 'AbortError' && !signal.aborted && shell.classList.contains('is-active')) {
          status.textContent = 'No se pudo reproducir la nota. Finaliza la llamada para volver a intentarlo.';
        }
      }
    }
  }, 'sound-voice-action');
  shell.append(art, status, callButton);
  mount.append(shell);
}

function musicBox(mount, data, { el, button, signal }) {
  const shell = el('div', 'sound-music-box');
  const scene = el('div', 'sound-music-scene');
  const lid = el('div', 'sound-music-lid');
  const music = el('span', 'sound-music-notes');
  music.setAttribute('aria-hidden', 'true');
  ['♪', '♫', '♪'].forEach((symbol, index) => {
    const note = el('span', 'sound-music-note', symbol);
    note.classList.add('sound-music-note-' + (index + 1));
    music.append(note);
  });
  const hint = message(el, 'Gira la manivela tres veces para abrir la cajita.');
  const status = el('p', 'sound-status', '0 de 3 giros');
  const notes = [72, 76, 74, 79, 76, 81, 77, 72];
  let turns = 0;
  let context;
  let pointer;
  let pointerMoved = false;

  const recording = data.audio ? new Audio(data.audio) : null;
  if (recording) recording.preload = 'none';
  status.setAttribute('role', 'status');
  scene.setAttribute('aria-hidden', 'true');
  scene.append(lid, music, el('div', 'sound-music-body'));

  function stopSynth() {
    if (!context) return;
    const active = context;
    context = null;
    shell.classList.remove('is-playing');
    active.close().catch(() => {});
  }

  if (recording) {
    recording.addEventListener('play', () => shell.classList.add('is-playing'), { signal });
    for (const event of ['pause', 'ended', 'error']) {
      recording.addEventListener(event, () => shell.classList.remove('is-playing'), { signal });
    }
  }

  signal.addEventListener('abort', () => {
    stopSynth();
    if (recording) {
      recording.pause();
      recording.removeAttribute('src');
      recording.load();
    }
    shell.classList.remove('is-playing');
  }, { once: true });

  async function play() {
    if (signal.aborted) return;
    stopSynth();
    try {
      if (recording) {
        recording.currentTime = 0;
        await recording.play();
      } else {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) throw new Error('Web Audio no disponible');
        const active = new AudioContext();
        context = active;
        await active.resume();
        if (signal.aborted || context !== active) return;
        shell.classList.add('is-playing');

        const start = active.currentTime + .025;
        let lastTone;
        for (const [index, note] of notes.entries()) {
          const time = start + index * .23;
          const tone = active.createOscillator();
          const volume = active.createGain();
          tone.type = 'triangle';
          tone.frequency.value = 440 * 2 ** ((note - 69) / 12);
          volume.gain.setValueAtTime(.0001, time);
          volume.gain.exponentialRampToValueAtTime(.09, time + .014);
          volume.gain.exponentialRampToValueAtTime(.0001, time + .46);
          tone.connect(volume).connect(active.destination);
          tone.start(time);
          tone.stop(time + .47);
          lastTone = tone;
        }
        lastTone.addEventListener('ended', () => {
          if (context === active) stopSynth();
        }, { once: true });
      }
    } catch {
      stopSynth();
      shell.classList.remove('is-playing');
      if (!signal.aborted) status.textContent = 'No se pudo reproducir la melodía. Puedes intentarlo de nuevo.';
    }
  }

  function turn() {
    if (turns >= 3) return;
    turns += 1;
    crank.style.setProperty('--sound-turn', (turns * 120) + 'deg');
    status.textContent = turns + ' de 3 giros';
    if (turns === 3) {
      shell.classList.add('is-open');
      crank.hidden = true;
      replay.hidden = false;
      replay.focus();
      status.textContent = 'La cajita está abierta.';
      play();
    }
  }

  const crank = button('Girar', (event) => {
    if (pointerMoved && event.detail > 0) {
      pointerMoved = false;
      return;
    }
    turn();
  }, 'sound-crank-control');
  const replay = button('Volver a escuchar', play);
  replay.hidden = true;
  crank.setAttribute('aria-label', 'Girar la manivela');
  const knob = el('span', 'sound-crank');
  knob.setAttribute('aria-hidden', 'true');
  crank.prepend(knob);

  crank.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
    pointerMoved = false;
    crank.setPointerCapture(event.pointerId);
  }, { signal });
  crank.addEventListener('pointermove', (event) => {
    if (pointer?.id !== event.pointerId) return;
    if (Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) < 16) return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointerMoved = true;
    turn();
  }, { signal });
  for (const type of ['pointerup', 'pointercancel']) {
    crank.addEventListener(type, () => { pointer = null; }, { signal });
  }

  shell.append(scene, hint, crank, replay, status);
  mount.append(shell);
}

function midnightRadio(mount, data, controls) {
  const { el, day, signal, button } = controls;
  const shell = el('div', 'sound-radio');
  const cabinet = el('div', 'sound-radio-cabinet');
  const speaker = el('div', 'sound-radio-speaker');
  const dial = el('div', 'sound-radio-dial');
  const label = el('label', 'sound-radio-label', 'Frecuencia FM');
  const frequency = el('output', 'sound-radio-frequency');
  const tuner = el('input', 'sound-radio-tuner');
  const status = el('p', 'sound-status');
  const station = el('div', 'sound-radio-station');
  const tuneId = 'sound-radio-tuner-' + day;
  const configuredFrequency = Number(data.frequency);
  const target = Number.isFinite(configuredFrequency) && configuredFrequency >= 88 && configuredFrequency <= 108
    ? Math.round(configuredFrequency * 10) / 10
    : 98.7;
  const start = target < 98 ? 108 : 88;
  let tuned = false;
  const songSource = typeof data.songAudio === 'string' ? data.songAudio.trim() : '';
  const songPlayer = songSource ? new Audio(songSource) : null;
  let replayButton;

  function playSong() {
    if (!songPlayer) return;
    try { songPlayer.currentTime = 0; } catch { /* El audio puede seguir cargando. */ }
    status.textContent = 'La estación está sonando.';
    const playback = songPlayer.play();
    if (playback && typeof playback.then === 'function') {
      playback.then(() => {
        if (replayButton) replayButton.hidden = true;
      }).catch(() => {
        status.textContent = 'La estación está lista. Pulsa reproducir para escuchar la canción.';
        if (replayButton) replayButton.hidden = false;
      });
    }
  }

  if (songPlayer) {
    songPlayer.preload = 'none';
    replayButton = button('Reproducir canción', playSong, 'experience-button sound-radio-replay');
    replayButton.hidden = true;
    signal.addEventListener('abort', () => {
      songPlayer.pause();
      songPlayer.removeAttribute('src');
      songPlayer.load();
    }, { once: true });
  }

  function formatFrequency(value) {
    return Number(value).toFixed(1).replace('.', ',') + ' MHz';
  }

  function tune() {
    const current = Number(tuner.value);
    frequency.value = formatFrequency(current);
    tuner.setAttribute('aria-valuetext', frequency.value);
    if (tuned || Math.abs(current - target) > .25) return;
    tuned = true;
    shell.classList.add('is-tuned');
    station.hidden = false;
    status.textContent = 'Encontraste la estación.';
    if (songPlayer) playSong();
  }

  status.setAttribute('role', 'status');
  status.textContent = 'Mueve el dial hasta ' + formatFrequency(target) + '.';
  speaker.setAttribute('aria-hidden', 'true');
  label.htmlFor = tuneId;
  frequency.htmlFor = tuneId;
  tuner.id = tuneId;
  tuner.type = 'range';
  tuner.min = '88';
  tuner.max = '108';
  tuner.step = '.1';
  tuner.value = String(start);
  tuner.addEventListener('input', tune, { signal });
  station.hidden = true;

  if (data.audio) station.append(audioPlayer(data.audio, 'Escuchar la dedicatoria de la radio', controls).group);
  else if (!data.songAudio) station.append(message(el, 'Aquí irá tu dedicatoria de voz.'));

  const songUrl = typeof data.songUrl === 'string' && /^https?:\/\//i.test(data.songUrl.trim())
    ? data.songUrl.trim()
    : '';
  if (songPlayer) {
    station.append(replayButton);
  } else if (songUrl) {
    const song = el('a', 'experience-button sound-song', data.songTitle ? 'Escuchar ' + data.songTitle : 'Escuchar la canción');
    song.href = songUrl;
    song.target = '_blank';
    song.rel = 'noopener noreferrer';
    station.append(song);
  } else {
    station.append(message(el, 'Aquí podrás enlazar una canción.'));
  }

  dial.append(label, frequency, tuner);
  cabinet.append(speaker, dial);
  shell.append(cabinet, status, station);
  mount.append(shell);
  tune();
}

export const sonido = {
  audio: cassette,
  musical: musicBox,
  radio: midnightRadio,
  voiceInbox,
  voiceCall,
};
