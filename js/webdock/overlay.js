// The music effect on other websites: a see-through layer over the page that
// shows the same effect as Hush, driven only by the measured music. Clicks
// go straight through it to the page. It only runs while music plays, the
// tab is visible and the overlay is switched on in the player settings.

import { createMusicVisuals } from '../player/visuals.js';
import { createAudioFeed } from '../player/audio-feed.js';

const OVERLAY_CSS = `
:host { all: initial; position: fixed; inset: 0; z-index: 2147483646; pointer-events: none; contain: strict; }
.layer { position: absolute; inset: 0; pointer-events: none; transition: opacity .35s ease; }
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
  }

  function unmount() {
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
