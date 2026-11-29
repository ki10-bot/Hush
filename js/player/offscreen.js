// Offscreen document: keeps the Hush player alive in the background so music
// continues while you browse. Only chrome.runtime is available here; the
// service worker persists state and relays it to Hush pages and the web dock.

import { createPlayerHost } from './engine.js';

const HEARTBEAT_MS = 5000;
let lastSent = 0;
let pending = null;
let pendingTimer = 0;

function send(state) {
  lastSent = Date.now();
  pending = null;
  clearTimeout(pendingTimer);
  chrome.runtime.sendMessage({ type: 'hush-player:state', state }).catch(() => {});
}

const host = createPlayerHost(document.getElementById('player'), (state, important) => {
  if (important || Date.now() - lastSent >= HEARTBEAT_MS) {
    send(state);
    return;
  }
  pending = state;
  clearTimeout(pendingTimer);
  pendingTimer = setTimeout(() => pending && send(pending), HEARTBEAT_MS - (Date.now() - lastSent));
}, { origin: location.origin });

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || message.type !== 'hush-player:host') return false;
  if (sender.id !== chrome.runtime.id || sender.tab) return false;
  if (message.cmd === 'ping') {
    sendResponse({ ok: true, hasTrack: host.hasTrack(), state: host.getState() });
    return false;
  }
  try {
    sendResponse(host.command(message.cmd, message.payload || {}));
  } catch (error) {
    sendResponse({ ok: false, error: String(error?.message || error) });
  }
  return false;
});

chrome.runtime.sendMessage({ type: 'hush-player:offscreen-ready' }).catch(() => {});
