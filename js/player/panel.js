// The Hush player panel. One implementation for the Hush desktop and for the
// dock Hush shows on other websites, so both look and behave the same.

import { playerView } from './client.js';
import { createTapTempo } from './tempo.js';
import { createRecentStore } from './recent.js';
import { createRecentStrip } from './recent-strip.js';

const S = (body) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
export const PLAYER_ICONS = Object.freeze({
  note: S('<path d="M9 17.5V5.8l10-2.3v11.7"/><circle cx="6.6" cy="17.6" r="2.4"/><circle cx="16.6" cy="15.3" r="2.4"/><path d="M9 9.3l10-2.3" stroke-opacity=".5"/>'),
  play: S('<path d="M8 5.6v12.8a.8.8 0 0 0 1.2.7l10.2-6.4a.8.8 0 0 0 0-1.4L9.2 4.9A.8.8 0 0 0 8 5.6Z" fill="currentColor" stroke="none"/>'),
  pause: S('<rect x="6.8" y="5" width="3.6" height="14" rx="1.1" fill="currentColor" stroke="none"/><rect x="13.6" y="5" width="3.6" height="14" rx="1.1" fill="currentColor" stroke="none"/>'),
  prev: S('<path d="M6.5 5.5v13"/><path d="M18 6.2v11.6a.7.7 0 0 1-1.1.6L9 12.6a.7.7 0 0 1 0-1.2l7.9-5.8a.7.7 0 0 1 1.1.6Z" fill="currentColor" stroke="none"/>'),
  next: S('<path d="M17.5 5.5v13"/><path d="M6 6.2v11.6a.7.7 0 0 0 1.1.6l7.9-5.8a.7.7 0 0 0 0-1.2L7.1 5.6A.7.7 0 0 0 6 6.2Z" fill="currentColor" stroke="none"/>'),
  loop: S('<path d="M17 3.8 20 6.8l-3 3"/><path d="M4 11.5V10a3.2 3.2 0 0 1 3.2-3.2H20"/><path d="M7 20.2 4 17.2l3-3"/><path d="M20 12.5V14a3.2 3.2 0 0 1-3.2 3.2H4"/>'),
  volume: S('<path d="M4.5 9.5h3l4.5-3.8v12.6l-4.5-3.8h-3a.8.8 0 0 1-.8-.8V10.3a.8.8 0 0 1 .8-.8Z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6"/><path d="M18 6.6a7.6 7.6 0 0 1 0 10.8"/>'),
  mute: S('<path d="M4.5 9.5h3l4.5-3.8v12.6l-4.5-3.8h-3a.8.8 0 0 1-.8-.8V10.3a.8.8 0 0 1 .8-.8Z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>'),
  close: S('<path d="m6.5 6.5 11 11M17.5 6.5l-11 11"/>'),
  eject: S('<path d="M12 5.5 5.8 13h12.4L12 5.5Z" fill="currentColor" stroke="none"/><path d="M6 17.5h12"/>'),
  tap: S('<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2" stroke-opacity=".55"/>')
});

const ERROR_TEXT = {
  unsupported: 'Dieser Link wird nicht unterstützt. Versuche YouTube, YouTube Music, Spotify, SoundCloud oder eine Audiodatei.',
  shortlink: 'SoundCloud-Kurzlinks gehen nicht. Öffne den Link und kopiere die volle Adresse.',
  embed: 'Der Urheber erlaubt das Abspielen nur auf der Originalseite.',
  gone: 'Dieser Titel ist nicht verfügbar oder privat.',
  autoplay: 'Der Browser hat den Start blockiert. Drücke Play.',
  host: 'Der Player konnte nicht gestartet werden.',
  empty: 'Füge zuerst einen Link ein.'
};

function formatTime(ms) {
  const total = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

function button(className, icon, label) {
  const node = document.createElement('button');
  node.type = 'button';
  node.className = className;
  node.innerHTML = PLAYER_ICONS[icon];
  node.dataset.label = label;
  return node;
}

/**
 * @param {object} options
 * @param {HTMLElement} options.mount     Where the panel element is appended.
 * @param {object} options.client         A player client (see client.js).
 * @param {(s: string) => string} options.t  Translator.
 * @param {object} [options.effects]      { modes: [{id,label}], get(): string, set(id) } – Hush only.
 * @param {object} [options.fx]           Shared effect settings (see fx.js): sensitivity, overlay, opacity.
 * @param {() => DOMRect|null} [options.anchor] Returns the dock icon's rect.
 * @param {() => string} [options.side]   Dock side: bottom, top, left or right.
 * @param {object} [options.recent]       Recently played store (see recent.js); created when missing.
 */
export function createPlayerPanel(options) {
  const { mount, client, effects = null, fx = null } = options;
  const t = options.t || ((s) => s);
  const tapper = createTapTempo();
  let open = false;
  let view = playerView(client.snapshot());
  let ticker = 0;
  let seeking = false;
  let hint = '';
  let hintTimer = 0;
  let lastVolume = view.volume || 70;
  let pendingTempo = null;

  const root = document.createElement('div');
  root.className = 'hush-player glass';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = `
    <div class="hush-player__now">
      <div class="hush-player__art">
        <img class="hush-player__thumb" alt="" referrerpolicy="no-referrer" hidden>
        <span class="hush-player__art-icon">${PLAYER_ICONS.note}</span>
        <span class="hush-player__eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
      </div>
      <div class="hush-player__meta">
        <strong class="hush-player__title"></strong>
        <small class="hush-player__sub"></small>
      </div>
    </div>
    <div class="hush-player__progress">
      <input class="hush-player__seek" type="range" min="0" max="1000" step="1" value="0">
      <div class="hush-player__times"><span data-role="elapsed">0:00</span><span data-role="total">0:00</span></div>
    </div>
    <div class="hush-player__controls">
      <div class="hush-player__transport"></div>
      <div class="hush-player__volume">
        <input class="hush-player__volume-range" type="range" min="0" max="100" step="1">
      </div>
    </div>
    <div class="hush-player__recent" hidden></div>
    <form class="hush-player__form" autocomplete="off">
      <input class="hush-player__input" type="text" inputmode="url" spellcheck="false">
      <button class="hush-player__submit" type="submit"></button>
    </form>
    <div class="hush-player__effects" hidden>
      <div class="hush-player__effects-row" role="radiogroup"></div>
      <button class="hush-player__tempo" type="button"></button>
    </div>
    <div class="hush-player__fx" hidden>
      <label class="hush-player__fx-row">
        <span class="hush-player__fx-label" data-text="Empfindlichkeit"></span>
        <input class="hush-player__fx-range" data-fx="sensitivity" type="range" min="25" max="250" step="5">
        <output class="hush-player__fx-value" data-fx-out="sensitivity"></output>
      </label>
      <div class="hush-player__fx-row">
        <span class="hush-player__fx-label" data-text="Auf anderen Websites"></span>
        <button class="hush-player__switch" type="button" role="switch" data-fx="overlay"><i></i></button>
      </div>
      <label class="hush-player__fx-row" data-fx-row="opacity">
        <span class="hush-player__fx-label" data-text="Deckkraft dort"></span>
        <input class="hush-player__fx-range" data-fx="overlayOpacity" type="range" min="10" max="90" step="5">
        <output class="hush-player__fx-value" data-fx-out="overlayOpacity"></output>
      </label>
    </div>
    <p class="hush-player__hint" aria-live="polite"></p>`;

  const $ = (selector) => root.querySelector(selector);
  const refs = {
    thumb: $('.hush-player__thumb'),
    title: $('.hush-player__title'),
    sub: $('.hush-player__sub'),
    seek: $('.hush-player__seek'),
    elapsed: $('[data-role="elapsed"]'),
    total: $('[data-role="total"]'),
    transport: $('.hush-player__transport'),
    volumeWrap: $('.hush-player__volume'),
    volume: $('.hush-player__volume-range'),
    form: $('.hush-player__form'),
    input: $('.hush-player__input'),
    submit: $('.hush-player__submit'),
    effects: $('.hush-player__effects'),
    effectsRow: $('.hush-player__effects-row'),
    tempo: $('.hush-player__tempo'),
    hint: $('.hush-player__hint'),
    fx: $('.hush-player__fx'),
    sensitivity: $('[data-fx="sensitivity"]'),
    sensitivityOut: $('[data-fx-out="sensitivity"]'),
    overlay: $('[data-fx="overlay"]'),
    opacityRow: $('[data-fx-row="opacity"]'),
    opacity: $('[data-fx="overlayOpacity"]'),
    opacityOut: $('[data-fx-out="overlayOpacity"]')
  };

  // Effect settings: how strongly the effects respond to the music, and the
  // optional see-through overlay on other websites (clicks pass through it).
  function syncFx() {
    if (!fx) return;
    const value = fx.get();
    const active = root.getRootNode().activeElement;
    if (active !== refs.sensitivity) refs.sensitivity.value = String(Math.round(value.sensitivity * 100));
    if (active !== refs.opacity) refs.opacity.value = String(Math.round(value.overlayOpacity * 100));
    refs.sensitivityOut.textContent = `${Math.round(Number(refs.sensitivity.value))} %`;
    refs.opacityOut.textContent = `${Math.round(Number(refs.opacity.value))} %`;
    refs.overlay.setAttribute('aria-checked', value.overlay ? 'true' : 'false');
    refs.overlay.classList.toggle('is-on', value.overlay);
    refs.opacityRow.classList.toggle('is-disabled', !value.overlay);
    refs.opacity.disabled = !value.overlay;
  }
  if (fx) {
    refs.fx.hidden = false;
    refs.sensitivity.addEventListener('input', () => {
      refs.sensitivityOut.textContent = `${refs.sensitivity.value} %`;
      fx.set({ sensitivity: Number(refs.sensitivity.value) / 100 });
    });
    refs.opacity.addEventListener('input', () => {
      refs.opacityOut.textContent = `${refs.opacity.value} %`;
      fx.set({ overlayOpacity: Number(refs.opacity.value) / 100 });
    });
    refs.overlay.addEventListener('click', () => {
      fx.set({ overlay: !fx.get().overlay }).then(syncFx);
      syncFx();
    });
    fx.subscribe(syncFx);
    fx.ready?.then?.(syncFx);
  }

  // Recently played: a small row for picking a track again with one click.
  const recentStore = options.recent || createRecentStore();
  const recentWrap = root.querySelector('.hush-player__recent');
  const recentStrip = createRecentStrip({
    size: 'xs',
    heading: true,
    t,
    onPlay: (url) => { send('load', { url }); }
  });
  recentWrap.append(recentStrip.element);
  function renderRecent() {
    const list = (recentStore.get().items || []).filter((entry) => entry.url !== view.url);
    recentStrip.update(list);
    recentWrap.hidden = !list.length;
  }
  const unsubscribeRecent = recentStore.subscribe(() => {
    renderRecent();
    if (open) place();
  });

  const loopBtn = button('hush-player__btn hush-player__btn--loop', 'loop', 'Wiederholen');
  const prevBtn = button('hush-player__btn', 'prev', 'Zurück');
  const playBtn = button('hush-player__btn hush-player__btn--play', 'play', 'Abspielen');
  const nextBtn = button('hush-player__btn', 'next', 'Weiter');
  const ejectBtn = button('hush-player__btn hush-player__btn--eject', 'eject', 'Entfernen');
  refs.transport.append(loopBtn, prevBtn, playBtn, nextBtn, ejectBtn);
  const muteBtn = button('hush-player__btn hush-player__btn--mute', 'volume', 'Ton aus');
  refs.volumeWrap.prepend(muteBtn);

  const effectButtons = [];
  if (effects) {
    refs.effects.hidden = false;
    effects.modes.forEach((mode) => {
      const node = document.createElement('button');
      node.type = 'button';
      node.className = 'hush-player__effect';
      node.dataset.effect = mode.id;
      node.dataset.label = mode.label;
      node.setAttribute('role', 'radio');
      node.addEventListener('click', () => {
        effects.set(mode.id);
        syncEffects();
      });
      refs.effectsRow.append(node);
      effectButtons.push(node);
    });
  }

  function flash(text, ms = 6000) {
    hint = text ? t(text) : '';
    clearTimeout(hintTimer);
    if (hint && ms) hintTimer = setTimeout(() => { hint = ''; render(); }, ms);
    render();
  }

  async function send(cmd, payload) {
    const result = await client.send(cmd, payload);
    if (result && result.ok === false && ERROR_TEXT[result.error]) flash(ERROR_TEXT[result.error]);
    return result;
  }

  refs.form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const url = refs.input.value.trim();
    if (!url) { flash(ERROR_TEXT.empty); refs.input.focus(); return; }
    refs.submit.disabled = true;
    const result = await send('load', { url });
    refs.submit.disabled = false;
    if (result?.ok !== false) {
      refs.input.value = '';
      flash('');
    }
  });
  playBtn.addEventListener('click', () => send(view.playing ? 'pause' : 'play'));
  prevBtn.addEventListener('click', () => send('prev'));
  nextBtn.addEventListener('click', () => send('next'));
  loopBtn.addEventListener('click', () => send('loop', { value: !view.loop }));
  ejectBtn.addEventListener('click', () => send('clear'));
  refs.volume.addEventListener('input', () => {
    const value = Number(refs.volume.value);
    if (value > 0) lastVolume = value;
    send('volume', { value });
  });
  muteBtn.addEventListener('click', () => {
    if (view.volume > 0) {
      lastVolume = view.volume;
      send('volume', { value: 0 });
    } else {
      send('volume', { value: lastVolume || 70 });
    }
  });
  refs.seek.addEventListener('input', () => {
    seeking = true;
    const ms = (Number(refs.seek.value) / 1000) * (view.duration || 0);
    refs.elapsed.textContent = formatTime(ms);
  });
  refs.seek.addEventListener('change', () => {
    const ms = (Number(refs.seek.value) / 1000) * (view.duration || 0);
    seeking = false;
    send('seek', { ms });
  });
  // Tapping: three or more taps set the tempo; one or two taps on a song
  // whose tempo is already known only line the visuals up with the beat.
  // The last tap is stored as a position in the track, so the beat stays
  // right after seeking or reloading.
  let tapTimer = 0;
  let lastTapAt = 0;
  refs.tempo.addEventListener('click', () => {
    const key = view.trackKey || view.key;
    if (!key) return;
    lastTapAt = Math.round(playerView(client.snapshot()).position);
    const result = tapper.tap();
    if (result) {
      pendingTempo = { key, bpm: result.bpm, at: lastTapAt };
      send('tempo', { key, bpm: result.bpm, at: lastTapAt });
    }
    clearTimeout(tapTimer);
    tapTimer = setTimeout(() => {
      const count = tapper.count();
      tapper.reset();
      const bpm = currentBpm();
      if (count > 0 && count < 3 && bpm) {
        pendingTempo = { key, bpm, at: lastTapAt };
        send('tempo', { key, bpm, at: lastTapAt });
        flash('Takt angeglichen.', 2500);
      }
      renderTempo();
    }, 2100);
    renderTempo();
  });

  function onKey(event) {
    if (!open) return;
    if (event.key === 'Escape') {
      event.stopPropagation();
      close();
    }
  }
  // Inside a (closed) shadow root, document listeners only see the host, so
  // clicks are judged by a listener on the shadow root and the document
  // listener ignores everything inside the host.
  function shadowHost() {
    const node = root.getRootNode();
    return typeof ShadowRoot !== 'undefined' && node instanceof ShadowRoot ? node : null;
  }
  function onPointerDown(event) {
    if (!open) return;
    const path = event.composedPath?.() || [];
    if (path.includes(root)) return;
    const shadow = shadowHost();
    if (shadow && event.currentTarget !== shadow && path.includes(shadow.host)) return;
    if (options.isToggle?.(path)) return;
    close();
  }

  function syncEffects() {
    if (!effects) return;
    const active = effects.get();
    effectButtons.forEach((node) => {
      const on = node.dataset.effect === active;
      node.classList.toggle('is-active', on);
      node.setAttribute('aria-checked', on ? 'true' : 'false');
    });
  }

  function currentBpm() {
    if (pendingTempo && pendingTempo.key === (view.trackKey || view.key)) return pendingTempo.bpm;
    // The real beat list wins over looked-up tempos; only tapping overrides it.
    if (view.grid?.bpm && view.tempo?.source !== 'tap') return view.grid.bpm;
    return view.tempo?.bpm || view.grid?.bpm || 0;
  }

  function renderTempo() {
    if (!effects) return;
    const taps = tapper.count();
    const bpm = currentBpm();
    refs.tempo.disabled = !view.key;
    let label;
    if (taps > 0 && taps < 3) label = t(bpm ? 'Tippen …' : 'Weiter tippen …');
    else if (bpm) label = `${Math.round(bpm)} BPM`;
    else label = t('Takt tippen');
    refs.tempo.innerHTML = `${PLAYER_ICONS.tap}<span></span>`;
    refs.tempo.querySelector('span').textContent = label;
    const onGrid = !!view.grid && !(view.tempo?.source === 'tap' && pendingTempo == null && view.tempo.bpm && view.grid.bpm
      && ![1, 2, 0.5].some((k) => Math.abs(view.tempo.bpm / (view.grid.bpm * k) - 1) < 0.04));
    refs.tempo.classList.toggle('is-grid', onGrid);
    refs.tempo.classList.toggle('is-auto', !onGrid && !!bpm && view.tempo?.source === 'auto' && !pendingTempo);
    refs.tempo.classList.toggle('is-missing', !bpm);
    refs.tempo.title = onGrid
      ? t('Tempo dieser Aufnahme – nur zur Anzeige, die Effekte folgen dem echten Klang')
      : t(bpm
        ? 'Mehrmals im Takt tippen, um das Tempo neu zu messen – nur zur Anzeige'
        : 'Im Takt tippen, um das Tempo zu messen');
    refs.tempo.setAttribute('aria-label', refs.tempo.title);
  }

  function relabel() {
    root.setAttribute('aria-label', t('Player'));
    [loopBtn, prevBtn, playBtn, nextBtn, ejectBtn, muteBtn, ...effectButtons].forEach((node) => {
      node.title = t(node.dataset.label);
      if (node.classList.contains('hush-player__effect')) node.textContent = t(node.dataset.label);
      else node.setAttribute('aria-label', t(node.dataset.label));
    });
    refs.input.placeholder = t('Link von YouTube, Spotify, SoundCloud …');
    refs.input.setAttribute('aria-label', t('Musik-Link'));
    refs.submit.textContent = t('Abspielen');
    refs.seek.setAttribute('aria-label', t('Position'));
    refs.volume.setAttribute('aria-label', t('Lautstärke'));
    refs.effectsRow.setAttribute('aria-label', t('Visuelle Effekte'));
    root.querySelectorAll('[data-text]').forEach((node) => { node.textContent = t(node.dataset.text); });
    refs.sensitivity.setAttribute('aria-label', t('Empfindlichkeit'));
    refs.sensitivity.title = t('Wie stark die Effekte auf die Musik reagieren – höher macht leise Musik sichtbarer');
    refs.overlay.setAttribute('aria-label', t('Effekt auf anderen Websites zeigen'));
    refs.overlay.title = t('Durchsichtig über jeder Website – Klicks gehen hindurch');
    refs.opacity.setAttribute('aria-label', t('Deckkraft auf anderen Websites'));
  }

  function render() {
    view = playerView(client.snapshot());
    const has = !!view.url;
    root.classList.toggle('is-playing', view.playing);
    root.classList.toggle('is-empty', !has);
    refs.title.textContent = has ? (view.title || view.label || t('Wird geladen …')) : t('Nichts ausgewählt');
    const parts = [];
    if (has) {
      if (view.artist) parts.push(view.artist);
      parts.push(view.label);
      if (view.count > 1 && view.index >= 0) parts.push(`${view.index + 1}/${view.count}`);
    }
    refs.sub.textContent = has ? parts.join(' · ') : t('Füge unten einen Link ein');
    if (view.thumbnail && refs.thumb.getAttribute('src') !== view.thumbnail) {
      refs.thumb.hidden = true;
      refs.thumb.onload = () => { refs.thumb.hidden = false; };
      refs.thumb.onerror = () => { refs.thumb.hidden = true; };
      refs.thumb.src = view.thumbnail;
    } else if (!view.thumbnail) {
      refs.thumb.hidden = true;
      refs.thumb.removeAttribute('src');
    }

    playBtn.innerHTML = PLAYER_ICONS[view.playing ? 'pause' : 'play'];
    playBtn.dataset.label = view.playing ? 'Pause' : 'Abspielen';
    playBtn.title = t(playBtn.dataset.label);
    playBtn.setAttribute('aria-label', playBtn.title);
    playBtn.disabled = !has;
    const caps = view.caps || {};
    prevBtn.disabled = !has || !caps.seek;
    nextBtn.disabled = !has || !caps.skip;
    ejectBtn.disabled = !has;
    loopBtn.classList.toggle('is-active', view.loop);
    loopBtn.setAttribute('aria-pressed', view.loop ? 'true' : 'false');

    const volumeLocked = has && caps.volume === false;
    refs.volume.disabled = volumeLocked;
    muteBtn.disabled = volumeLocked;
    if (root.getRootNode().activeElement !== refs.volume) refs.volume.value = String(view.volume);
    muteBtn.innerHTML = PLAYER_ICONS[view.volume > 0 ? 'volume' : 'mute'];
    refs.volumeWrap.title = volumeLocked ? t('Spotify erlaubt keine Lautstärkeregelung im eingebetteten Player.') : '';

    renderProgress();
    renderTempo();
    syncEffects();
    syncFx();
    renderRecent();

    let message = hint;
    if (!message && view.error && ERROR_TEXT[view.error]) message = t(ERROR_TEXT[view.error]);
    if (!message && view.preview) message = t('Spotify spielt nur 30-Sekunden-Vorschauen. Melde dich im Browser bei Spotify an.');
    refs.hint.textContent = message;
    refs.hint.hidden = !message;
  }

  function renderProgress() {
    if (seeking) return;
    view = playerView(client.snapshot());
    const duration = view.duration || 0;
    refs.seek.disabled = !duration || !view.caps?.seek;
    refs.seek.value = String(duration ? Math.round((view.position / duration) * 1000) : 0);
    refs.seek.style.setProperty('--progress', `${duration ? (view.position / duration) * 100 : 0}%`);
    refs.elapsed.textContent = formatTime(view.position);
    refs.total.textContent = duration ? formatTime(duration) : '–:––';
  }

  function place() {
    const rect = options.anchor?.();
    const side = options.side?.() || 'bottom';
    const width = root.offsetWidth || 340;
    const height = root.offsetHeight || 300;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let left;
    let top;
    if (!rect) {
      left = (vw - width) / 2;
      top = vh - height - 110;
    } else if (side === 'top') {
      left = rect.left + rect.width / 2 - width / 2;
      top = rect.bottom + 14;
    } else if (side === 'left') {
      left = rect.right + 14;
      top = rect.top + rect.height / 2 - height / 2;
    } else if (side === 'right') {
      left = rect.left - width - 14;
      top = rect.top + rect.height / 2 - height / 2;
    } else {
      left = rect.left + rect.width / 2 - width / 2;
      top = rect.top - height - 14;
    }
    root.style.left = `${Math.round(Math.min(Math.max(10, left), vw - width - 10))}px`;
    root.style.top = `${Math.round(Math.min(Math.max(10, top), vh - height - 10))}px`;
    root.dataset.side = side;
  }

  function show() {
    if (open) { place(); return; }
    open = true;
    render();
    root.classList.remove('is-leaving');
    root.classList.add('is-open');
    root.setAttribute('aria-hidden', 'false');
    place();
    requestAnimationFrame(place);
    clearInterval(ticker);
    ticker = setInterval(() => { if (view.playing) renderProgress(); }, 500);
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('pointerdown', onPointerDown, true);
    shadowHost()?.addEventListener('pointerdown', onPointerDown, true);
    if (!view.url) setTimeout(() => refs.input.focus(), 60);
    if (view.url && !view.thumbnail) client.send('meta').catch?.(() => {});
  }

  function close() {
    if (!open) return;
    open = false;
    clearInterval(ticker);
    tapper.reset();
    root.classList.add('is-leaving');
    root.classList.remove('is-open');
    root.setAttribute('aria-hidden', 'true');
    document.removeEventListener('keydown', onKey, true);
    document.removeEventListener('pointerdown', onPointerDown, true);
    shadowHost()?.removeEventListener('pointerdown', onPointerDown, true);
    setTimeout(() => { if (!open) root.classList.remove('is-leaving'); }, 260);
    options.onClose?.();
  }

  const unsubscribe = client.subscribe(() => {
    if (pendingTempo && view.tempo?.bpm === pendingTempo.bpm && view.tempo?.at === pendingTempo.at) pendingTempo = null;
    if (open) render();
    options.onChange?.(playerView(client.snapshot()));
  });

  mount.append(root);
  relabel();
  render();

  return {
    element: root,
    open: show,
    close,
    toggle() { if (open) close(); else show(); },
    isOpen: () => open,
    reposition() { if (open) place(); },
    relocalize() { relabel(); recentStrip.relocalize(); render(); },
    refresh() { if (open) render(); syncEffects(); },
    destroy() {
      close();
      unsubscribe();
      unsubscribeRecent();
      root.remove();
    }
  };
}
