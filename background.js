import { parsePlayerLink, oembedUrl } from './js/player/links.js';

const OFFSCREEN_URL = 'offscreen.html';
const PLAYER_CONFIG_KEY = 'hush-player:v1';
const PLAYER_LIVE_KEY = 'hush-player:live';
const INPAGE_CSS_KEY = 'hush-inpage-css';
const REFERER_RULE_ID = 4101;
const REFERER_VALUE = 'https://ki10-bot.github.io/';
const DEFAULT_CONFIG = Object.freeze({ url: '', loop: false, volume: 70, position: 0, tempo: {}, meta: null });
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
  chrome.storage.local.remove(INPAGE_CSS_KEY).catch(() => {});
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
  await setLive({ thumbnail: meta.thumbnail, metaTitle: meta.title, metaArtist: meta.artist });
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

async function onHostState(state) {
  if (!state || typeof state !== 'object') return;
  const config = await getConfig();
  if (state.url && config.url && state.url !== config.url) return;
  await setLive({ ...state });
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
      tempo[key] = { bpm, at: Math.max(0, Number(payload.at) || 0) }; // a beat, as a position in the track (ms)
      const keys = Object.keys(tempo);
      if (keys.length > 60) keys.slice(0, keys.length - 60).forEach((old) => delete tempo[old]);
      await setConfig({ tempo });
      return { ok: true };
    }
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

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || typeof message !== 'object' || sender.id !== chrome.runtime.id) return false;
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
    case 'hush:tab-hosts':
      return reply(openTabHosts());
    default:
      return false;
  }
});
