// The music effect on other websites: a see-through layer over the page that
// shows the same effect as Hush, driven only by the measured music. Clicks
// go straight through it to the page. It only runs while music plays, the
// tab is visible and the overlay is switched on in the player settings.

import { createMusicVisuals } from '../player/visuals.js';
import { createAudioFeed } from '../player/audio-feed.js';

const OVERLAY_CSS = `
:host { all: initial; position: fixed; inset: 0; z-index: 2147483646; pointer-events: none; contain: strict; }
.layer { position: absolute; inset: 0; pointer-events: none; transition: opacity .35s ease; --aura-x: -999px; --aura-y: -999px; --aura-r: 190px; --aura-s: 0; }
.layer.has-aura { -webkit-mask-image: radial-gradient(circle var(--aura-r) at var(--aura-x) var(--aura-y), rgba(0, 0, 0, calc(1 - var(--aura-s) * 0.820)) calc(var(--aura-r) * 0), rgba(0, 0, 0, calc(1 - var(--aura-s) * 0.791)) calc(var(--aura-r) * 0.12), rgba(0, 0, 0, calc(1 - var(--aura-s) * 0.700)) calc(var(--aura-r) * 0.25), rgba(0, 0, 0, calc(1 - var(--aura-s) * 0.561)) calc(var(--aura-r) * 0.38), rgba(0, 0, 0, calc(1 - var(--aura-s) * 0.410)) calc(var(--aura-r) * 0.5), rgba(0, 0, 0, calc(1 - var(--aura-s) * 0.259)) calc(var(--aura-r) * 0.62), rgba(0, 0, 0, calc(1 - var(--aura-s) * 0.120)) calc(var(--aura-r) * 0.75), rgba(0, 0, 0, calc(1 - var(--aura-s) * 0.029)) calc(var(--aura-r) * 0.88), rgba(0, 0, 0, 1) calc(var(--aura-r) * 1)); mask-image: radial-gradient(circle var(--aura-r) at var(--aura-x) var(--aura-y), rgba(0, 0, 0, calc(1 - var(--aura-s) * 0.820)) calc(var(--aura-r) * 0), rgba(0, 0, 0, calc(1 - var(--aura-s) * 0.791)) calc(var(--aura-r) * 0.12), rgba(0, 0, 0, calc(1 - var(--aura-s) * 0.700)) calc(var(--aura-r) * 0.25), rgba(0, 0, 0, calc(1 - var(--aura-s) * 0.561)) calc(var(--aura-r) * 0.38), rgba(0, 0, 0, calc(1 - var(--aura-s) * 0.410)) calc(var(--aura-r) * 0.5), rgba(0, 0, 0, calc(1 - var(--aura-s) * 0.259)) calc(var(--aura-r) * 0.62), rgba(0, 0, 0, calc(1 - var(--aura-s) * 0.120)) calc(var(--aura-r) * 0.75), rgba(0, 0, 0, calc(1 - var(--aura-s) * 0.029)) calc(var(--aura-r) * 0.88), rgba(0, 0, 0, 1) calc(var(--aura-r) * 1)); }
canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
`;

/**
 * @param {object} options
 * @param {{get: Function, subscribe: Function}} options.fx  Shared settings (fx.js).
 * @param {() => object|null} options.view  Current player view.
 * @param {() => boolean} options.alive     Whether the extension is reachable.
 */
export function createMusicOverlay(options) {
  const chromeApi = globalThis.chrome;
  const feed = createAudioFeed({ listen: false });
  let host = null;
  let layer = null;
  let visuals = null;
  let port = null;
  let retryTimer = 0;
  let destroyed = false;
  const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');

  function wanted() {
    const fx = options.fx.get();
    const view = options.view();
    return !destroyed && fx.overlay && fx.mode !== 'off' && !!view?.playing && !document.hidden && options.alive();
  }

  // A soft, invisible "aura" around the pointer: there the effect becomes
  // even more see-through, so you can see what you're about to click. It
  // follows the pointer with a little easing and fades in and out gently.
  const aura = { x: 0, y: 0, tx: 0, ty: 0, s: 0, target: 0, raf: 0, last: 0, known: false };
  const AURA_FOLLOW_MS = 70;
  const AURA_FADE_IN_MS = 260;
  const AURA_FADE_OUT_MS = 420;

  function auraFrame(now) {
    aura.raf = 0;
    if (!layer) return;
    const dt = aura.last ? Math.min(64, now - aura.last) : 16;
    aura.last = now;
    const instant = !!reduced?.matches;
    const follow = instant ? 1 : 1 - Math.exp(-dt / AURA_FOLLOW_MS);
    aura.x += (aura.tx - aura.x) * follow;
    aura.y += (aura.ty - aura.y) * follow;
    const fade = 1 - Math.exp(-dt / (aura.target > aura.s ? AURA_FADE_IN_MS : AURA_FADE_OUT_MS));
    aura.s += (aura.target - aura.s) * (instant ? 1 : fade);
    const settled = Math.abs(aura.tx - aura.x) < 0.3 && Math.abs(aura.ty - aura.y) < 0.3 && Math.abs(aura.target - aura.s) < 0.01;
    if (settled) {
      aura.x = aura.tx;
      aura.y = aura.ty;
      aura.s = aura.target;
    }
    layer.style.setProperty('--aura-x', `${aura.x.toFixed(1)}px`);
    layer.style.setProperty('--aura-y', `${aura.y.toFixed(1)}px`);
    layer.style.setProperty('--aura-s', aura.s.toFixed(3));
    layer.classList.toggle('has-aura', aura.s > 0.001);
    if (settled) aura.last = 0;
    else aura.raf = requestAnimationFrame(auraFrame);
  }

  function kickAura() {
    if (!aura.raf && layer) aura.raf = requestAnimationFrame(auraFrame);
  }

  function onPointerMove(event) {
    if (event.pointerType === 'touch') return;
    aura.tx = event.clientX;
    aura.ty = event.clientY;
    if (!aura.known) {
      // First sighting: start right under the pointer instead of gliding in.
      aura.x = aura.tx;
      aura.y = aura.ty;
      aura.known = true;
    }
    aura.target = 1;
    kickAura();
  }

  function onPointerGone(event) {
    if (event.type === 'mouseout' && event.relatedTarget) return;
    aura.target = 0;
    aura.known = false;
    kickAura();
  }

  const auraListeners = [
    [window, 'pointermove', onPointerMove],
    [window, 'pointerdown', onPointerMove],
    [document, 'mouseout', onPointerGone],
    [window, 'blur', onPointerGone]
  ];

  function listenAura(on) {
    auraListeners.forEach(([target, type, fn]) => {
      if (on) target.addEventListener(type, fn, { capture: true, passive: true });
      else target.removeEventListener(type, fn, { capture: true });
    });
    if (!on) {
      cancelAnimationFrame(aura.raf);
      Object.assign(aura, { raf: 0, last: 0, s: 0, target: 0, known: false });
    }
  }

  function mount() {
    if (host) return;
    host = document.createElement('hush-music-overlay');
    host.setAttribute('aria-hidden', 'true');
    const shadow = host.attachShadow({ mode: 'closed' });
    const style = document.createElement('style');
    style.textContent = OVERLAY_CSS;
    layer = document.createElement('div');
    layer.className = 'layer';
    const canvas = document.createElement('canvas');
    layer.append(canvas);
    shadow.append(style, layer);
    (document.documentElement || document.body).append(host);
    visuals = createMusicVisuals({ canvas, feed });
    listenAura(true);
  }

  function unmount() {
    if (host) listenAura(false);
    visuals?.destroy();
    visuals = null;
    host?.remove();
    host = null;
    layer = null;
  }

  function connect() {
    if (port || destroyed) return;
    clearTimeout(retryTimer);
    try {
      port = chromeApi.runtime.connect({ name: 'hush-audio' });
    } catch {
      port = null;
      return;
    }
    port.onMessage.addListener((frame) => feed.push(frame));
    port.onDisconnect.addListener(() => {
      void chromeApi.runtime?.lastError; // read it, so Chrome doesn't log it
      port = null;
      // The service worker restarted: reconnect while still needed.
      if (wanted()) retryTimer = setTimeout(sync, 1000);
    });
  }

  function disconnect() {
    clearTimeout(retryTimer);
    try { port?.disconnect(); } catch {}
    port = null;
  }

  function sync() {
    if (!wanted()) {
      disconnect();
      unmount();
      return;
    }
    const fx = options.fx.get();
    mount();
    connect();
    layer.style.opacity = String(fx.overlayOpacity);
    visuals.setReducedMotion(!!reduced?.matches);
    visuals.setSensitivity(fx.sensitivity);
    visuals.setMode(fx.mode);
    visuals.update(options.view());
  }

  const unsubscribe = options.fx.subscribe(sync);

  return {
    sync,
    destroy() {
      destroyed = true;
      unsubscribe();
      disconnect();
      unmount();
    }
  };
}
