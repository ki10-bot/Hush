import { parsePlayerLink, oembedUrl, trackKeyFor } from './js/player/links.js';
import { paletteFromBlob, samePalette } from './js/player/palette.js';
import { lookupBpm } from './js/player/bpm.js';
import { lookupBeats, BEATS_KEY, BEATS_LIMIT } from './js/player/beats.js';
import { RECENT_KEY, pushRecent, sanitizeRecent } from './js/player/recent.js';

const OFFSCREEN_URL = 'offscreen.html';
const PLAYER_CONFIG_KEY = 'hush-player:v1';
const PLAYER_LIVE_KEY = 'hush-player:live';
const PIN_QUEUE_KEY = 'hush-pin-requests';
const WEB_DOCK_SNAPSHOT_KEY = 'hush-webdock:snapshot';
const REFERER_RULE_ID = 4101;
const REFERER_VALUE = 'https://ki10-bot.github.io/';
const DEFAULT_CONFIG = Object.freeze({ url: '', loop: false, volume: 70, position: 0, tempo: {}, meta: null, autoTempo: true, palettes: {} });
const HUSH_APPS = new Set(['finder', 'settings', 'widgets', 'spaces', 'player']);

// ---------------------------------------------------------------------------
// Toolbar button

chrome.action.onClicked.addListener(() => {
  chrome.tabs.create({ url: chrome.runtime.getURL('newtab.html') });
});

// ---------------------------------------------------------------------------
// Setup

// The web dock reads the live player state from session storage.
chrome.storage.session.setAccessLevel?.({ accessLevel: 'TRUSTED_AND_UNTRUSTED_CONTEXTS' })?.catch?.(() => {});

// Extension pages send no Referer, and YouTube's embed refuses to play without
// one (error 153). This rule adds one, only for frames Hush itself opens.
async function installRefererRule() {
  if (!chrome.declarativeNetRequest?.updateDynamicRules) return;
  try {
    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: [REFERER_RULE_ID],
      addRules: [{
        id: REFERER_RULE_ID,
        priority: 1,
        action: {
          type: 'modifyHeaders',
          requestHeaders: [{ header: 'referer', operation: 'set', value: REFERER_VALUE }]
        },
        condition: {
          requestDomains: ['youtube-nocookie.com', 'youtube.com'],
          resourceTypes: ['sub_frame'],
          initiatorDomains: [chrome.runtime.id]
        }
      }]
    });
  } catch (error) {
    console.warn('Hush: Referer-Regel konnte nicht gesetzt werden.', error);
  }
}

chrome.runtime.onInstalled.addListener(() => {
  installRefererRule();
  chrome.storage.local.remove('hush-inpage-css').catch(() => {});
});
chrome.runtime.onStartup.addListener(installRefererRule);

// ---------------------------------------------------------------------------
// Small helpers

let queue = Promise.resolve();
function serial(task) {
  const run = queue.then(task, task);
  queue = run.catch(() => {});
  return run;
}

async function getConfig() {
  const stored = await chrome.storage.local.get(PLAYER_CONFIG_KEY);
  return { ...DEFAULT_CONFIG, ...(stored[PLAYER_CONFIG_KEY] || {}) };
}

function setConfig(patch) {
  return serial(async () => {
    const next = { ...(await getConfig()), ...patch };
    await chrome.storage.local.set({ [PLAYER_CONFIG_KEY]: next });
    return next;
  });
}

async function getLive() {
  const stored = await chrome.storage.session.get(PLAYER_LIVE_KEY);
  return stored[PLAYER_LIVE_KEY] || null;
}

function setLive(patch, replace = false) {
  return serial(async () => {
    const base = replace ? {} : (await getLive()) || {};
    const next = patch === null ? null : { ...base, ...patch };
    if (next) {
      next.playing = next.status === 'playing' || next.status === 'buffering';
      await chrome.storage.session.set({ [PLAYER_LIVE_KEY]: next });
    } else {
      await chrome.storage.session.remove(PLAYER_LIVE_KEY);
    }
    return next;
  });
}

// ---------------------------------------------------------------------------
// Offscreen document

let creating = null;

async function hasOffscreen() {
  if (!chrome.runtime.getContexts) return false;
  const contexts = await chrome.runtime.getContexts({
    contextTypes: ['OFFSCREEN_DOCUMENT'],
    documentUrls: [chrome.runtime.getURL(OFFSCREEN_URL)]
  });
  return contexts.length > 0;
}

async function ensureOffscreen() {
  if (await hasOffscreen()) return;
  if (!creating) {
    creating = chrome.offscreen.createDocument({
      url: OFFSCREEN_URL,
      reasons: ['AUDIO_PLAYBACK'],
      justification: 'Plays the music chosen in the Hush player in the background.'
    }).finally(() => { creating = null; });
  }
  await creating;
}

async function closeOffscreen() {
  if (await hasOffscreen()) await chrome.offscreen.closeDocument().catch(() => {});
}

async function toHost(cmd, payload = {}) {
  for (let attempt = 0; attempt < 12; attempt += 1) {
    try {
      const response = await chrome.runtime.sendMessage({ type: 'hush-player:host', cmd, payload });
      if (response) return response;
    } catch {
      // The offscreen script may still be starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 120));
  }
  return { ok: false, error: 'host' };
}

// ---------------------------------------------------------------------------
// Player

async function fetchMeta(link) {
  const endpoint = oembedUrl(link);
  if (!endpoint) return { url: link.url, title: link.title || '', artist: '', thumbnail: '' };
  try {
    const response = await fetch(endpoint, { credentials: 'omit' });
    if (!response.ok) throw new Error(String(response.status));
    const data = await response.json();
    const thumb = typeof data.thumbnail_url === 'string' && /^https:\/\//.test(data.thumbnail_url) ? data.thumbnail_url : '';
    return {
      url: link.url,
      title: String(data.title || '').slice(0, 200),
      artist: String(data.author_name || '').slice(0, 120),
      thumbnail: thumb
    };
  } catch {
    return { url: link.url, title: link.title || '', artist: '', thumbnail: '' };
  }
}

async function refreshMeta(link) {
  const meta = await fetchMeta(link);
  const config = await getConfig();
  if (config.url !== link.url) return;
  await setConfig({ meta });
  const live = await setLive({ thumbnail: meta.thumbnail, metaTitle: meta.title, metaArtist: meta.artist });
  enrich(live);
  recordRecent(live, { meta });
}

async function loadTrack(url, { startAt = 0, autoplay = true } = {}) {
  const parsed = parsePlayerLink(url);
  if (!parsed.ok) return { ok: false, error: parsed.error };
  const link = parsed.link;
  const previous = await getConfig();
  const sameTrack = previous.url === link.url;
  const config = await setConfig({ url: link.url, position: startAt, meta: sameTrack ? previous.meta : null });
  await setLive({
    url: link.url, source: link.source, label: link.label, kind: link.kind, key: link.key,
    status: 'loading', position: startAt, positionAt: Date.now(), duration: 0,
    title: link.title || '', artist: '', error: '', preview: false,
    volume: config.volume, loop: config.loop,
    thumbnail: config.meta?.thumbnail || '', metaTitle: config.meta?.title || '', metaArtist: config.meta?.artist || ''
  }, true);
  await ensureOffscreen();
  const result = await toHost('load', { url: link.url, autoplay, startAt, volume: config.volume, loop: config.loop });
  if (!sameTrack || !config.meta) refreshMeta(link);
  return result;
}

let lastPositionSave = 0;
let lastRecent = '';

// "Zuletzt gespielt": remember every track that actually starts playing.
function recordRecent(live, config) {
  if (!live?.url || live.status !== 'playing') return;
  const meta = config?.meta && config.meta.url === live.url ? config.meta : null;
  const entry = {
    url: live.url,
    title: live.title || live.metaTitle || meta?.title || '',
    artist: live.artist || live.metaArtist || meta?.artist || '',
    thumb: live.thumbnail || meta?.thumbnail || ''
  };
  const signature = JSON.stringify(entry);
  if (signature === lastRecent) return;
  lastRecent = signature;
  serial(async () => {
    const stored = await chrome.storage.local.get(RECENT_KEY);
    const next = pushRecent(sanitizeRecent(stored[RECENT_KEY]), entry);
    await chrome.storage.local.set({ [RECENT_KEY]: next });
  }).catch(() => {});
}

async function onHostState(state) {
  if (!state || typeof state !== 'object') return;
  const config = await getConfig();
  if (state.url && config.url && state.url !== config.url) return;
  const live = await setLive({ ...state });
  enrich(live);
  recordRecent(live, config);
  const settled = ['paused', 'ended', 'error'].includes(state.status);
  if (state.url && (settled || Date.now() - lastPositionSave > 15000)) {
    lastPositionSave = Date.now();
    const position = state.status === 'ended' ? 0 : Math.max(0, Number(state.position) || 0);
    await setConfig({ position });
  }
}

async function playerCommand(cmd, payload = {}) {
  const config = await getConfig();
  switch (cmd) {
    case 'load':
      return loadTrack(payload.url, { startAt: 0, autoplay: true });
    case 'play': {
      if (await hasOffscreen()) {
        const ping = await toHost('ping');
        if (ping?.hasTrack) return toHost('play');
      }
      if (!config.url) return { ok: false, error: 'empty' };
      return loadTrack(config.url, { startAt: config.position || 0, autoplay: true });
    }
    case 'toggle': {
      const live = await getLive();
      const running = (await hasOffscreen()) && live?.playing;
      return playerCommand(running ? 'pause' : 'play');
    }
    case 'pause':
    case 'next':
    case 'prev':
    case 'seek':
      if (!(await hasOffscreen())) return { ok: false, error: 'empty' };
      return toHost(cmd, payload);
    case 'volume': {
      const value = Math.round(Math.min(100, Math.max(0, Number(payload.value) || 0)));
      await setConfig({ volume: value });
      await setLive({ volume: value });
      if (await hasOffscreen()) return toHost('volume', { value });
      return { ok: true };
    }
    case 'loop': {
      const value = !!payload.value;
      await setConfig({ loop: value });
      await setLive({ loop: value });
      if (await hasOffscreen()) return toHost('loop', { value });
      return { ok: true };
    }
    case 'tempo': {
      const key = String(payload.key || '').slice(0, 140);
      const bpm = Math.round(Math.min(200, Math.max(40, Number(payload.bpm) || 0)));
      if (!key || !bpm) return { ok: false, error: 'invalid' };
      const tempo = { ...(config.tempo || {}) };
      // `at` is a beat, as a position in the track (ms).
      delete tempo[key];
      tempo[key] = { bpm, at: Math.max(0, Number(payload.at) || 0), source: 'tap' };
      await setConfig({ tempo: trimTempo(tempo) });
      return { ok: true };
    }
    case 'autotempo':
      await setConfig({ autoTempo: payload.value !== false });
      if (payload.value !== false) enrich(await getLive());
      return { ok: true };
    case 'stop': {
      const live = await getLive();
      await closeOffscreen();
      if (live) await setLive({ status: 'idle' });
      return { ok: true };
    }
    case 'clear':
      await closeOffscreen();
      await setConfig({ url: '', position: 0, meta: null });
      await setLive(null);
      return { ok: true };
    case 'meta': {
      if (!config.url) return { ok: false, error: 'empty' };
      const parsed = parsePlayerLink(config.url);
      if (parsed.ok && !config.meta) await refreshMeta(parsed.link);
      return { ok: true };
    }
    default:
      return { ok: false, error: 'unknown' };
  }
}

// ---------------------------------------------------------------------------
// Cover colours and tempo for the visuals

const TEMPO_LIMIT = 300;
const PALETTE_LIMIT = 60;
const enriching = new Set();
const beatsFailed = new Map();

function trimTempo(tempo) {
  const keys = Object.keys(tempo);
  // Tapped tempos are worth more than looked-up ones; drop lookups first.
  let excess = keys.length - TEMPO_LIMIT;
  for (const key of keys) {
    if (excess <= 0) break;
    if (tempo[key]?.source !== 'tap') { delete tempo[key]; excess -= 1; }
  }
  for (const key of Object.keys(tempo)) {
    if (excess <= 0) break;
    delete tempo[key];
    excess -= 1;
  }
  return tempo;
}

function youtubeThumb(id) {
  return /^[\w-]{6,20}$/.test(id || '') ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : '';
}

async function computePalette(url) {
  const config = await getConfig();
  if (config.palettes?.[url]) return config.palettes[url];
  const response = await fetch(url, { credentials: 'omit' });
  if (!response.ok) throw new Error(String(response.status));
  const palette = await paletteFromBlob(await response.blob());
  if (!palette) return null;
  const palettes = { ...(config.palettes || {}) };
  delete palettes[url];
  palettes[url] = palette;
  const keys = Object.keys(palettes);
  if (keys.length > PALETTE_LIMIT) keys.slice(0, keys.length - PALETTE_LIMIT).forEach((old) => delete palettes[old]);
  await setConfig({ palettes });
  return palette;
}

function once(id, task) {
  if (enriching.has(id)) return;
  enriching.add(id);
  Promise.resolve().then(task).catch(() => {}).finally(() => enriching.delete(id));
}

// Fills in what the embeds don't tell: the cover of the current song in a
// YouTube playlist, the cover colours and the song's tempo.
function enrich(live) {
  if (!live?.url) return;
  if (live.source === 'youtube' && live.trackId) {
    const thumb = youtubeThumb(live.trackId);
    if (thumb && thumb !== live.thumbnail) {
      setLive({ thumbnail: thumb }).then(enrich);
      return;
    }
  }
  const thumbnail = live.thumbnail;
  if (thumbnail && live.paletteFor !== thumbnail) {
    once(`palette:${thumbnail}`, async () => {
      const palette = await computePalette(thumbnail);
      const current = await getLive();
      if (current?.thumbnail !== thumbnail) return;
      if (!samePalette(palette, current.palette) || current.paletteFor !== thumbnail) {
        await setLive({ palette: palette || null, paletteFor: thumbnail });
      }
    });
  }
  const title = live.title || live.metaTitle;
  if (!title) return;
  let base = live;
  if (!live.key) {
    const parsed = parsePlayerLink(live.url);
    if (!parsed.ok) return;
    base = { ...live, key: parsed.link.key, kind: parsed.link.kind };
  }
  const key = trackKeyFor(base);
  if (!key) return;
  const song = { title, artist: live.artist || live.metaArtist || '', duration: live.duration || 0 };
  // Beat positions need the length to pick the right cut; wait for it.
  if (song.duration > 0 && !(Date.now() - (beatsFailed.get(key) || 0) < 120000)) {
    once(`beats:${key}`, async () => {
      const config = await getConfig();
      if (config.autoTempo === false) return;
      const stored = (await chrome.storage.local.get(BEATS_KEY))[BEATS_KEY] || {};
      const known = stored[key];
      if (known && (known.beats || Date.now() - (known.checked || 0) < 3 * 86400000)) return;
      let result = null;
      try {
        result = await lookupBeats(song);
      } catch {
        beatsFailed.set(key, Date.now()); // offline or rate-limited: retry in a while
        return;
      }
      const fresh = (await chrome.storage.local.get(BEATS_KEY))[BEATS_KEY] || {};
      delete fresh[key];
      fresh[key] = result ? { ...result, at: Date.now() } : { checked: Date.now() };
      const keys = Object.keys(fresh);
      if (keys.length > BEATS_LIMIT) keys.slice(0, keys.length - BEATS_LIMIT).forEach((old) => delete fresh[old]);
      await chrome.storage.local.set({ [BEATS_KEY]: fresh });
    });
  }
  once(`tempo:${key}`, async () => {
    const config = await getConfig();
    if (config.autoTempo === false || config.tempo?.[key]) return;
    const bpm = await lookupBpm(song);
    const fresh = await getConfig();
    if (fresh.tempo?.[key]) return; // tapped in the meantime
    const tempo = { ...(fresh.tempo || {}) };
    tempo[key] = bpm ? { bpm, at: 0, source: 'auto' } : { bpm: 0, at: 0, source: 'none', checked: Date.now() };
    await setConfig({ tempo: trimTempo(tempo) });
  });
}

// ---------------------------------------------------------------------------
// Pinning from the web dock. Hush owns the pinned list, so requests are queued
// and Hush applies them (right away if a Hush tab is open, else on next open).
// The web dock snapshot is patched at once so every site shows the change.

function normalizePageUrl(raw) {
  try {
    const url = new URL(String(raw || ''));
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return '';
    url.hash = '';
    let href = url.href;
    if (href.endsWith('/')) href = href.slice(0, -1);
    return href;
  } catch {
    return '';
  }
}

async function faviconDataUrl(pageUrl) {
  try {
    const src = new URL(chrome.runtime.getURL('/_favicon/'));
    src.searchParams.set('pageUrl', pageUrl);
    src.searchParams.set('size', '64');
    const response = await fetch(src.toString());
    if (!response.ok) return '';
    const blob = await response.blob();
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let binary = '';
    for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return `data:${blob.type || 'image/png'};base64,${btoa(binary)}`;
  } catch {
    return '';
  }
}

function pinRequest(op, raw, title, sender) {
  return serial(async () => {
    const url = normalizePageUrl(raw);
    if (!url) return { ok: false, error: 'url' };
    const cleanTitle = String(title || sender.tab?.title || new URL(url).hostname).replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 80);
    const stored = await chrome.storage.local.get([PIN_QUEUE_KEY, WEB_DOCK_SNAPSHOT_KEY]);
    const queue = Array.isArray(stored[PIN_QUEUE_KEY]) ? stored[PIN_QUEUE_KEY].slice(-49) : [];
    queue.push({ op, url, title: cleanTitle, at: Date.now() });
    const patch = { [PIN_QUEUE_KEY]: queue };
    const snapshot = stored[WEB_DOCK_SNAPSHOT_KEY];
    if (snapshot?.groups) {
      const groups = snapshot.groups.map((group) => group.filter((item) => !(item.source === 'dock-pinned' && normalizePageUrl(item.url) === url)));
      if (op === 'pin') {
        const favicon = await faviconDataUrl(url);
        const item = { id: `pending:${url}`, kind: 'link', source: 'dock-pinned', url, title: cleanTitle, favicon, darkFavicon: false };
        const index = groups.findIndex((group) => group.some((entry) => entry.source === 'dock-pinned'));
        if (index >= 0) groups[index].push(item);
        else groups.splice(Math.min(1, groups.length), 0, [item]);
      }
      patch[WEB_DOCK_SNAPSHOT_KEY] = { ...snapshot, groups: groups.filter((group) => group.length), at: Date.now() };
    }
    await chrome.storage.local.set(patch);
    return { ok: true };
  });
}

// ---------------------------------------------------------------------------
// Web dock helpers

function hostKey(url) {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return ''; }
}

function webUrl(raw) {
  try {
    const url = new URL(String(raw || ''));
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : '';
  } catch {
    return '';
  }
}

async function openUrlFromDock(raw, sender, newTab) {
  const url = webUrl(raw);
  if (!url) return { ok: false };
  const senderTab = sender.tab;
  if (newTab || !senderTab) {
    await chrome.tabs.create({ url, index: senderTab ? senderTab.index + 1 : undefined, openerTabId: senderTab?.id });
    return { ok: true };
  }
  const target = hostKey(url);
  const tabs = await chrome.tabs.query({});
  const existing = tabs
    .filter((tab) => tab.id !== senderTab.id && hostKey(tab.url || '') === target)
    .sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0))[0];
  if (existing) {
    await chrome.tabs.update(existing.id, { active: true });
    if (existing.windowId != null) await chrome.windows.update(existing.windowId, { focused: true }).catch(() => {});
    return { ok: true };
  }
  await chrome.tabs.update(senderTab.id, { url });
  return { ok: true };
}

async function openHushApp(app, sender) {
  const clean = HUSH_APPS.has(app) ? app : '';
  const url = chrome.runtime.getURL(`newtab.html${clean ? `#app=${clean}` : ''}`);
  await chrome.tabs.create({ url, index: sender.tab ? sender.tab.index + 1 : undefined, openerTabId: sender.tab?.id });
  return { ok: true };
}

async function openTabHosts() {
  const tabs = await chrome.tabs.query({});
  return { ok: true, hosts: [...new Set(tabs.map((tab) => hostKey(tab.url || '')).filter(Boolean))] };
}

// ---------------------------------------------------------------------------
// Messages

// The web dock gets Hush's stylesheet through a message instead of loading
// the file itself: a page whose connection to the extension is gone would
// otherwise produce "Unsafe attempt to load URL" errors.
let webDockCss = null;
function webDockStyles() {
  webDockCss ||= fetch(chrome.runtime.getURL('styles.css'))
    .then((response) => response.text())
    .catch(() => { webDockCss = null; return ''; });
  return webDockCss.then((css) => ({ ok: true, css }));
}

// Music overlay on websites: visible tabs that show it connect a port and
// receive the measurements of the playing music (from audio-bridge.js).
const audioPorts = new Set();
chrome.runtime.onConnect.addListener((port) => {
  if (port.name !== 'hush-audio' || port.sender?.id !== chrome.runtime.id) return;
  audioPorts.add(port);
  port.onDisconnect.addListener(() => audioPorts.delete(port));
});
function relayAudioFrame(frame) {
  if (!audioPorts.size || !frame || typeof frame !== 'object') return;
  audioPorts.forEach((port) => {
    try { port.postMessage(frame); } catch { audioPorts.delete(port); }
  });
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || typeof message !== 'object' || sender.id !== chrome.runtime.id) return false;
  if (message.type === 'hush-audio:frame') {
    relayAudioFrame(message.frame);
    return false;
  }
  const reply = (promise) => {
    Promise.resolve(promise)
      .then((result) => sendResponse(result || { ok: true }))
      .catch((error) => sendResponse({ ok: false, error: String(error?.message || error) }));
    return true;
  };
  switch (message.type) {
    case 'hush-player:cmd':
      return reply(playerCommand(String(message.cmd || ''), message.payload || {}));
    case 'hush-player:state':
      if (sender.tab) return false;
      onHostState(message.state);
      return false;
    case 'hush:open-url':
      return reply(openUrlFromDock(message.url, sender, !!message.newTab));
    case 'hush:open-app':
      return reply(openHushApp(String(message.app || ''), sender));
    case 'hush:webdock-hello':
      // Lets the loader confirm the extension is really reachable first.
      return reply({ ok: true, version: chrome.runtime.getManifest().version });
    case 'hush:webdock-css':
      return reply(webDockStyles());
    case 'hush:tab-hosts':
      return reply(openTabHosts());
    case 'hush:pin-url':
      return reply(pinRequest('pin', message.url, message.title, sender));
    case 'hush:unpin-url':
      return reply(pinRequest('unpin', message.url, message.title, sender));
    default:
      return false;
  }
});
