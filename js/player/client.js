// Player client for Hush pages. In the extension it talks to the service
// worker (which drives the offscreen player); in the local preview it runs the
// engine directly in the page.

import { createPlayerHost } from './engine.js';
import { parsePlayerLink, trackKeyFor } from './links.js';
import { paletteFromImage } from './palette.js';
import { BEATS_KEY, unpackBeats } from './beats.js';

export const PLAYER_CONFIG_KEY = 'hush-player:v1';
export const PLAYER_LIVE_KEY = 'hush-player:live';

const chromeApi = globalThis.chrome;
const HAS_EXTENSION = !!(chromeApi?.runtime?.id && chromeApi?.storage?.session && chromeApi?.storage?.local);
const DEFAULT_CONFIG = Object.freeze({ url: '', loop: false, volume: 70, position: 0, tempo: {}, meta: null, autoTempo: true });

function extensionClient() {
  let config = { ...DEFAULT_CONFIG };
  let live = null;
  let beats = {};
  const listeners = new Set();
  const notify = () => listeners.forEach((fn) => fn(snapshot()));
  const snapshot = () => ({ config, live, beats });

  // After an extension reload/update the old page context loses its
  // connection; every chrome.* call then throws "Extension context
  // invalidated". Check first and stay quiet instead of throwing.
  const alive = () => {
    try { return !!chromeApi.runtime?.id; } catch { return false; }
  };
  const ready = (async () => {
    if (!alive()) throw new Error('context');
    return Promise.all([
      chromeApi.storage.local.get([PLAYER_CONFIG_KEY, BEATS_KEY]),
      chromeApi.storage.session.get(PLAYER_LIVE_KEY)
    ]);
  })().then(([local, session]) => {
    config = { ...DEFAULT_CONFIG, ...(local[PLAYER_CONFIG_KEY] || {}) };
    beats = local[BEATS_KEY] || {};
    live = session[PLAYER_LIVE_KEY] || null;
    notify();
  }).catch(() => {});

  const onStorage = (changes, area) => {
    if (!alive()) {
      try { chromeApi.storage.onChanged.removeListener(onStorage); } catch {}
      return;
    }
    if (area === 'local' && changes[PLAYER_CONFIG_KEY]) {
      config = { ...DEFAULT_CONFIG, ...(changes[PLAYER_CONFIG_KEY].newValue || {}) };
      notify();
    }
    if (area === 'local' && changes[BEATS_KEY]) {
      beats = changes[BEATS_KEY].newValue || {};
      notify();
    }
    if (area === 'session' && changes[PLAYER_LIVE_KEY]) {
      live = changes[PLAYER_LIVE_KEY].newValue || null;
      notify();
    }
  };
  try { chromeApi.storage.onChanged.addListener(onStorage); } catch {}

  return {
    available: true,
    ready,
    snapshot,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    async send(cmd, payload = {}) {
      if (cmd === 'load') {
        const parsed = parsePlayerLink(payload.url);
        if (!parsed.ok) return { ok: false, error: parsed.error };
      }
      if (!alive()) return { ok: false, error: 'context' };
      try {
        return await chromeApi.runtime.sendMessage({ type: 'hush-player:cmd', cmd, payload }) || { ok: false };
      } catch (error) {
        return { ok: false, error: String(error?.message || error) };
      }
    }
  };
}

// Local preview: the embed lives in a hidden box inside the page.
function pageClient() {
  let config = { ...DEFAULT_CONFIG };
  let live = null;
  const listeners = new Set();
  const notify = () => listeners.forEach((fn) => fn(snapshot()));
  const snapshot = () => ({ config, live });
  try {
    config = { ...DEFAULT_CONFIG, ...JSON.parse(localStorage.getItem(PLAYER_CONFIG_KEY) || '{}') };
  } catch {}
  const saveConfig = (patch) => {
    config = { ...config, ...patch };
    try { localStorage.setItem(PLAYER_CONFIG_KEY, JSON.stringify(config)); } catch {}
  };
  let host = null;
  // Without the extension, cover colours only work for CORS-enabled images.
  let paletteUrl = '';
  const pagePalette = () => {
    const thumb = playerView(snapshot()).thumbnail;
    if (!thumb || thumb === paletteUrl) return;
    paletteUrl = thumb;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const palette = paletteFromImage(img, (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }));
        if (palette && paletteUrl === thumb) { live = { ...(live || {}), palette, paletteFor: thumb }; notify(); }
      } catch {}
    };
    img.src = thumb;
  };
  const ensureHost = () => {
    if (host) return host;
    const box = document.createElement('div');
    box.className = 'hush-player-host';
    box.setAttribute('aria-hidden', 'true');
    document.body.append(box);
    host = createPlayerHost(box, (state) => {
      live = { ...(live || {}), ...state, playing: state.status === 'playing' || state.status === 'buffering' };
      pagePalette();
      if (state.url && ['paused', 'ended'].includes(state.status)) saveConfig({ position: state.status === 'ended' ? 0 : state.position });
      notify();
    });
    return host;
  };

  return {
    available: true,
    ready: Promise.resolve(),
    snapshot,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    async send(cmd, payload = {}) {
      if (cmd === 'load') {
        const parsed = parsePlayerLink(payload.url);
        if (!parsed.ok) return { ok: false, error: parsed.error };
        saveConfig({ url: parsed.link.url, position: 0, meta: null });
        live = null;
        const result = ensureHost().command('load', { url: parsed.link.url, autoplay: true, volume: config.volume, loop: config.loop });
        notify();
        return result;
      }
      if (cmd === 'play' && (!host || !host.hasTrack())) {
        if (!config.url) return { ok: false, error: 'empty' };
        return ensureHost().command('load', { url: config.url, autoplay: true, startAt: config.position, volume: config.volume, loop: config.loop });
      }
      if (cmd === 'toggle') return this.send(live?.playing ? 'pause' : 'play');
      if (cmd === 'volume') saveConfig({ volume: Math.round(Number(payload.value) || 0) });
      if (cmd === 'loop') saveConfig({ loop: !!payload.value });
      if (cmd === 'tempo') {
        const tempo = { ...(config.tempo || {}) };
        tempo[payload.key] = { bpm: payload.bpm, at: payload.at, source: 'tap' };
        saveConfig({ tempo });
        notify();
        return { ok: true };
      }
      if (cmd === 'clear') {
        host?.command('stop');
        saveConfig({ url: '', position: 0, meta: null });
        live = null;
        notify();
        return { ok: true };
      }
      if (cmd === 'stop') {
        host?.command('stop');
        if (live) live = { ...live, status: 'idle', playing: false };
        notify();
        return { ok: true };
      }
      if (cmd === 'meta') return { ok: true };
      if (cmd === 'autotempo') { saveConfig({ autoTempo: payload.value !== false }); notify(); return { ok: true }; }
      if (!host) {
        notify();
        return { ok: cmd === 'volume' || cmd === 'loop' };
      }
      const result = host.command(cmd, payload);
      notify();
      return result;
    }
  };
}

export function createPlayerClient() {
  return HAS_EXTENSION ? extensionClient() : pageClient();
}

// Combines stored config and live state into what the UI shows.
// Decoded beat grids, so views don't unpack the same list again and again.
const gridCache = new Map();
function gridFor(entry, key) {
  if (!entry?.beats) return null;
  const cached = gridCache.get(key);
  if (cached && cached.packed === entry.beats) return cached.grid;
  const list = unpackBeats(entry.beats);
  if (list.length < 16) return null;
  const grid = Object.freeze({
    beats: list,
    bpm: Number(entry.bpm) || 0,
    intensity: Number(entry.intensity) || 0.85,
    busy: !!entry.busy,
    length: Number(entry.length) || 0
  });
  gridCache.set(key, { packed: entry.beats, grid });
  if (gridCache.size > 6) gridCache.delete(gridCache.keys().next().value);
  return grid;
}

export function playerView(snapshot) {
  const { config = DEFAULT_CONFIG, live = null, beats = {} } = snapshot || {};
  const url = live?.url || config.url || '';
  const parsed = url ? parsePlayerLink(url) : null;
  const link = parsed?.ok ? parsed.link : null;
  const meta = config.meta && config.meta.url === url ? config.meta : null;
  const sameLive = live?.url === url;
  const trackKey = link ? trackKeyFor({ key: link.key, kind: link.kind, trackId: sameLive ? live.trackId : '', title: sameLive ? live.title : '' }) : '';
  const tempoEntry = (config.tempo?.[trackKey]?.bpm ? config.tempo[trackKey] : null)
    || (config.tempo?.[link?.key]?.bpm ? config.tempo[link.key] : null);
  const thumbnail = live?.thumbnail || meta?.thumbnail || youtubeThumb(link);
  const status = live?.url === url ? (live.status || 'idle') : (url ? 'idle' : 'empty');
  const playing = status === 'playing' || status === 'buffering';
  const now = Date.now();
  let position = live?.url === url ? Number(live.position) || 0 : Number(config.position) || 0;
  if (playing && live?.positionAt) position += now - live.positionAt;
  const duration = live?.url === url ? Number(live.duration) || 0 : 0;
  if (duration) position = Math.min(position, duration);
  return {
    url,
    link,
    key: link?.key || '',
    source: link?.source || '',
    label: link?.label || '',
    title: live?.title || live?.metaTitle || meta?.title || link?.title || '',
    artist: live?.artist || live?.metaArtist || meta?.artist || '',
    thumbnail,
    palette: sameLive && Array.isArray(live.palette) && live.paletteFor === thumbnail ? live.palette : null,
    trackKey,
    status,
    playing,
    position,
    duration,
    index: live?.index ?? -1,
    count: live?.count ?? 0,
    caps: live?.caps || defaultCaps(link?.source),
    error: live?.url === url ? live.error || '' : '',
    preview: !!live?.preview,
    volume: Number.isFinite(Number(config.volume)) ? Number(config.volume) : 70,
    loop: !!config.loop,
    tempo: link ? tempoEntry : null,
    grid: link && config.autoTempo !== false ? gridFor(beats?.[trackKey], trackKey) : null,
    autoTempo: config.autoTempo !== false
  };
}

function youtubeThumb(link) {
  if (link?.source !== 'youtube' || !/^[\w-]{6,20}$/.test(link.id || '')) return '';
  return `https://i.ytimg.com/vi/${link.id}/hqdefault.jpg`;
}

function defaultCaps(source) {
  if (source === 'spotify') return { volume: false, seek: true, skip: false, loop: true };
  if (source === 'audio') return { volume: true, seek: true, skip: false, loop: true };
  if (source) return { volume: true, seek: true, skip: true, loop: true };
  return { volume: true, seek: false, skip: false, loop: true };
}
