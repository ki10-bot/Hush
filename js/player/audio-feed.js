// Receives the measurements of the music that audio-tap.js takes inside the
// hidden player and hands the newest one to the visuals.

const SPEC_BINS = 32;
const STALE_MS = 260;

const unit = (value) => {
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;
};

/** Accepts only well-formed frames; everything is clamped to 0…1. */
export function sanitizeAudioFrame(raw) {
  if (!raw || typeof raw !== 'object' || raw.v !== 1) return null;
  const bands = Array.isArray(raw.bands) ? raw.bands.slice(0, 7).map(unit) : [];
  while (bands.length < 7) bands.push(0);
  const spec = Array.isArray(raw.spec) ? raw.spec.slice(0, SPEC_BINS).map((v) => unit(Number(v) / 255)) : [];
  while (spec.length < SPEC_BINS) spec.push(0);
  return {
    at: Number(raw.at) || Date.now(),
    level: unit(raw.level),
    bands,
    kick: unit(raw.kick),
    snare: unit(raw.snare),
    hat: unit(raw.hat),
    spec
  };
}

/**
 * @param {{listen?: boolean}} [options] listen: receive frames as runtime
 *   messages (Hush pages). Content scripts get them through a port instead
 *   and call push() themselves.
 */
export function createAudioFeed(options = {}) {
  const chromeApi = globalThis.chrome;
  let frame = null;
  let receivedAt = -Infinity;
  let serial = 0;
  const listeners = new Set();
  let available = false;
  try { available = options.listen !== false && !!(chromeApi?.runtime?.id && chromeApi.runtime.onMessage); } catch {}

  function push(raw) {
    const clean = sanitizeAudioFrame(raw);
    if (!clean) return;
    frame = clean;
    receivedAt = performance.now();
    serial += 1;
    listeners.forEach((fn) => fn(frame));
  }

  if (available) {
    chromeApi.runtime.onMessage.addListener((message, sender) => {
      if (message?.type !== 'hush-audio:frame' || sender?.id !== chromeApi.runtime.id) return false;
      push(message.frame);
      return false;
    });
  }

  return {
    available,
    /** Newest frame, or null when nothing arrived lately (no music, no data). */
    latest(now = performance.now()) {
      return frame && now - receivedAt < STALE_MS ? frame : null;
    },
    /** Increases with every frame, to spot new onsets. */
    serial: () => serial,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    push
  };
}
