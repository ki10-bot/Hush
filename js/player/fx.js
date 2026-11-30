// Settings of the music effects that Hush and the dock on websites share:
// how strongly the effects respond, whether they also appear on other
// websites as a see-through overlay, and how opaque that overlay is.
// Kept in chrome.storage.local (content scripts can read and write it);
// the local preview falls back to localStorage.

export const FX_KEY = 'hush-music:fx';
export const FX_MODES = Object.freeze(['horizon', 'strings', 'spectrum', 'ring', 'edge', 'pulsar', 'tunnel', 'off']);
export const FX_DEFAULTS = Object.freeze({
  sensitivity: 1,      // 0.25 … 2.5 – multiplies the measured sound
  overlay: false,      // show the effect on other websites too
  overlayOpacity: 0.45, // 0.1 … 0.9
  mode: 'horizon'      // mirrored from Hush's effect choice
});

const num = (value, fallback, min, max) => {
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};

export function sanitizeFx(raw) {
  const value = raw && typeof raw === 'object' ? raw : {};
  return {
    sensitivity: Math.round(num(value.sensitivity, FX_DEFAULTS.sensitivity, 0.25, 2.5) * 100) / 100,
    overlay: value.overlay === true,
    overlayOpacity: Math.round(num(value.overlayOpacity, FX_DEFAULTS.overlayOpacity, 0.1, 0.9) * 100) / 100,
    mode: FX_MODES.includes(value.mode) ? value.mode : FX_DEFAULTS.mode
  };
}

export function createFxStore() {
  const chromeApi = globalThis.chrome;
  const useChrome = (() => {
    try { return !!(chromeApi?.runtime?.id && chromeApi.storage?.local); } catch { return false; }
  })();
  let current = sanitizeFx(null);
  const listeners = new Set();
  const emit = () => listeners.forEach((fn) => { try { fn(current); } catch {} });

  const apply = (raw) => {
    const next = sanitizeFx(raw);
    if (JSON.stringify(next) === JSON.stringify(current)) return;
    current = next;
    emit();
  };

  let ready;
  if (useChrome) {
    ready = chromeApi.storage.local.get(FX_KEY)
      .then((stored) => apply(stored?.[FX_KEY]))
      .catch(() => {});
    try {
      chromeApi.storage.onChanged.addListener((changes, area) => {
        if (area === 'local' && changes[FX_KEY]) apply(changes[FX_KEY].newValue);
      });
    } catch {}
  } else {
    try { apply(JSON.parse(localStorage.getItem(FX_KEY) || 'null')); } catch {}
    window.addEventListener('storage', (event) => {
      if (event.key !== FX_KEY) return;
      try { apply(JSON.parse(event.newValue || 'null')); } catch {}
    });
    ready = Promise.resolve();
  }

  return {
    ready,
    get: () => current,
    async set(patch) {
      const next = sanitizeFx({ ...current, ...patch });
      if (JSON.stringify(next) === JSON.stringify(current)) return current;
      current = next;
      emit();
      try {
        if (useChrome) {
          if (!chromeApi.runtime?.id) return current;
          await chromeApi.storage.local.set({ [FX_KEY]: current });
        } else {
          localStorage.setItem(FX_KEY, JSON.stringify(current));
        }
      } catch {}
      return current;
    },
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }
  };
}
