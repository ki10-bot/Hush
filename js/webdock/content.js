// The Hush dock on every website. Bundled into js/webdock/dock.js (see entry.js).
//
// It renders the snapshot Hush publishes (same items, same look) inside a
// closed shadow root, styled by Hush's own stylesheet. The only addition is the
// small gear at the top-right corner with the options for hiding the dock, and
// a pin button that puts the current page into the dock.
// Icons arrive as data URLs, so the page never sees which sites are in the dock.

import { itemIcon, iconEl, builtinIcon } from '../icons.js';
import { t, useLanguage } from '../i18n.js';
import { createPlayerClient, playerView } from '../player/client.js';
import { createPlayerPanel } from '../player/panel.js';
import { WEB_DOCK_PREFS_KEY, WEB_DOCK_SNAPSHOT_KEY, sanitizeWebDockPrefs } from './bridge.js';
import { createFxStore } from '../player/fx.js';
import { createMusicOverlay } from './overlay.js';

const chromeApi = globalThis.chrome;
const HOST = location.hostname.replace(/^www\./, '').toLowerCase();
const FALLBACK_SNAPSHOT = Object.freeze({
  version: 1,
  language: (navigator.language || 'en').slice(0, 2),
  magnify: false,
  autoHide: false,
  playerEnabled: true,
  iconSize: 46,
  vars: {},
  dataset: { dockSide: 'bottom', dockAlign: 'center', dockStyle: 'island' },
  classes: ['no-magnify'],
  groups: [
    [{ id: 'app:finder', kind: 'app', app: 'finder', title: 'Ablage', source: 'dock-app' }],
    [
      { id: 'app:settings', kind: 'app', app: 'settings', title: 'Darstellung', source: 'dock-app' },
      { id: 'app:player', kind: 'app', app: 'player', title: 'Player', source: 'dock-app' }
    ]
  ]
});
const GEAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.3 3.6h3.4l.5 2.3 1.7 1 2.2-.8 1.7 3-1.7 1.5v2l1.7 1.5-1.7 3-2.2-.8-1.7 1-.5 2.3h-3.4l-.5-2.3-1.7-1-2.2.8-1.7-3L6.1 13v-2L4.4 9.5l1.7-3 2.2.8 1.7-1 .3-2.3Z"/><circle cx="12" cy="12" r="2.6"/></svg>';
const APP_LABELS = {
  finder: 'Ablage · Lesezeichen',
  settings: 'Darstellung · Einstellungen',
  widgets: 'Widgets · Desktop',
  spaces: 'Hush Spaces'
};

let snapshot = FALLBACK_SNAPSHOT;
let prefs = sanitizeWebDockPrefs({});
let hiddenForNow = false;
let host = null;
let shadow = null;
let refs = {};
let panel = null;
let client = null;
let playerViewState = null;
let mounted = false;

function scopeCss(text) {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/@font-face\s*\{[^}]*\}/g, '')
    .replace(/url\((?:'[^']*'|"[^"]*"|[^)]*)\)/g, 'none')
    .replace(/:root\b/g, '.hush-root')
    .replace(/(^|[\s,{}>+~(])(?:html|body)(?=[\s.,:{>[#)])/g, '$1.hush-root');
}

const OWN_CSS = `
:host { all: initial !important; position: fixed !important; left: 0 !important; top: 0 !important; width: 0 !important; height: 0 !important; z-index: 2147483646 !important; display: block !important; }
.hush-root { position: static !important; width: 0 !important; height: 0 !important; min-height: 0 !important; overflow: visible !important; background: none !important; margin: 0 !important; padding: 0 !important; color: var(--text); font-size: 13px; line-height: normal; }
.hush-root .dock-wrap, .hush-root.dock-autohide.dock-visible .dock-wrap { pointer-events: none !important; }
.hush-root .dock, .hush-root .dock-item, .hush-root .webdock-gear { pointer-events: auto !important; }
.hush-root.dock-autohide:not(.dock-visible) .dock, .hush-root.dock-autohide:not(.dock-visible) .dock-item,
.hush-root.dock-autohide:not(.dock-visible) .webdock-gear { pointer-events: none !important; }
.hush-root.dock-autohide.dock-visible.dock-leaving .dock-wrap { opacity: 0 !important; }
.hush-root.is-hidden .dock-wrap, .hush-root.is-hidden .hush-player { display: none !important; }
.hush-root.is-fullscreen .dock-wrap { display: none !important; }
.webdock-embed { position: fixed !important; inset: 0 !important; z-index: 60 !important; pointer-events: auto !important; background: rgba(0, 0, 0, .3); -webkit-backdrop-filter: blur(10px) saturate(1.1); backdrop-filter: blur(10px) saturate(1.1); opacity: 0; transition: opacity .22s ease; }
.webdock-embed.is-open { opacity: 1; }
.webdock-embed.is-leaving { opacity: 0; pointer-events: none !important; }
.webdock-embed__frame { position: absolute !important; inset: 0 !important; width: 100% !important; height: 100% !important; border: 0 !important; margin: 0 !important; padding: 0 !important; background: transparent !important; color-scheme: dark; display: block !important; }
.hush-root.is-hidden .webdock-embed, .hush-root.is-fullscreen .webdock-embed { display: none !important; }
.webdock-gear {
  position: absolute; top: 0; right: 4px; z-index: 3;
  width: 20px; height: 20px; padding: 0; display: grid; place-items: center;
  border-radius: 50%; border: 1px solid rgba(255, 255, 255, .22);
  background: rgba(var(--dock-rgb, 13, 13, 17), .92); color: rgba(240, 240, 245, .86);
  box-shadow: 0 4px 12px rgba(0, 0, 0, .35); cursor: pointer;
  opacity: 0; transform: scale(.8); transition: opacity .18s, transform .22s var(--spring, ease);
}
.webdock-gear svg { width: 13px; height: 13px; }
.dock-wrap:hover .webdock-gear, .webdock-gear:focus-visible, .webdock-gear[aria-expanded="true"] { opacity: 1; transform: scale(1); }
.webdock-gear:hover { color: #fff; }
.hush-root.theme-light .webdock-gear { background: rgba(245, 245, 248, .96); color: #16161c; border-color: rgba(0, 0, 0, .14); }
.hush-root .dock-item.webdock-pin .builtin-icon { opacity: .78; transition: opacity .18s, transform .2s var(--spring, ease); }
.hush-root .dock-item.webdock-pin:hover .builtin-icon { opacity: 1; }
.hush-root .dock-item.webdock-pin .builtin-icon .glyph svg { transition: transform .25s var(--spring, ease); transform-origin: 50% 85%; }
.hush-root .dock-item.webdock-pin .builtin-icon .glyph svg .pin-body { fill: currentColor; fill-opacity: 0; transition: fill-opacity .2s; }
.hush-root .dock-item.webdock-pin:hover .builtin-icon .glyph svg { transform: rotate(-12deg); }
.hush-root .dock-item.webdock-pin.is-active .builtin-icon { opacity: 1; box-shadow: inset 0 0 0 1.5px rgba(255, 255, 255, .5), 0 6px 18px rgba(0, 0, 0, .3); }
.hush-root .dock-item.webdock-pin.is-active .builtin-icon .glyph svg { transform: none; }
.hush-root .dock-item.webdock-pin.is-active .builtin-icon .glyph svg .pin-body { fill-opacity: .9; }
.hush-root .dock-item.webdock-pin.is-busy { pointer-events: none; }
.context-menu.webdock-menu { position: fixed; min-width: 260px; }
.context-menu.webdock-menu .context-item__hint { display: block; font-size: 10px; opacity: .55; margin-top: 2px; white-space: normal; }
.context-menu.webdock-menu .context-item { align-items: flex-start; height: auto; padding-top: 7px; padding-bottom: 7px; }
`;

async function loadStyles() {
  let text = '';
  // Through the service worker, never as a direct file request (see entry.js).
  const reply = await send({ type: 'hush:webdock-css' });
  if (shutDownDone) return;
  if (typeof reply?.css === 'string') text = scopeCss(reply.css);
  const css = `${text}\n${OWN_CSS}`;
  try {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    shadow.adoptedStyleSheets = [sheet];
  } catch {
    const style = document.createElement('style');
    style.textContent = css;
    shadow.prepend(style);
  }
}

// Everything Hush shows on a page is solid: a press on the dock, its menu or
// the player must never also reach the website. Events from inside the
// shadow root bubble out through the host element, so the host stops them
// there – after Hush's own handlers ran, before the page's handlers on
// body, document or window see them.
export const SHIELDED_EVENTS = Object.freeze([
  'pointerdown', 'pointerup', 'pointercancel', 'mousedown', 'mouseup', 'click', 'dblclick', 'auxclick', 'contextmenu',
  'touchstart', 'touchmove', 'touchend', 'touchcancel', 'keydown', 'keyup', 'keypress', 'dragstart', 'selectstart'
]);
const FORM_FIELD = 'input, textarea, select, [contenteditable]';

export function shieldHost(target, { onPress } = {}) {
  const stop = (event) => {
    event.stopPropagation();
    if (event.type === 'pointerdown') onPress?.(event);
    // No text selection or drag starting on the page from a press on the dock.
    const inField = event.composedPath().some((node) => node?.matches?.(FORM_FIELD));
    if (!inField && (event.type === 'mousedown' || event.type === 'dragstart' || event.type === 'selectstart') && event.cancelable) event.preventDefault();
  };
  SHIELDED_EVENTS.forEach((type) => target.addEventListener(type, stop));
}

function mount() {
  if (mounted) return;
  mounted = true;
  host = document.createElement('hush-dock');
  shadow = host.attachShadow({ mode: 'closed' });
  shieldHost(host, {
    // A press while the dock is fading out keeps it.
    onPress: () => { if (refs.root?.classList.contains('dock-leaving')) setDockVisible(true); }
  });
  const root = document.createElement('div');
  root.className = 'hush-root';
  root.innerHTML = `
    <div class="dock-wrap" id="dockWrap">
      <div class="dock glass" id="dock" role="toolbar"></div>
      <button class="webdock-gear" type="button" aria-haspopup="menu" aria-expanded="false">${GEAR}</button>
    </div>
    <div class="dock-tooltip" id="dockTooltip" aria-hidden="true"></div>
    <div class="context-menu glass webdock-menu" id="contextMenu" role="menu" aria-hidden="true"></div>`;
  shadow.append(root);
  refs = {
    root,
    wrap: root.querySelector('.dock-wrap'),
    dock: root.querySelector('.dock'),
    gear: root.querySelector('.webdock-gear'),
    tip: root.querySelector('.dock-tooltip'),
    menu: root.querySelector('.context-menu')
  };
  bindDock();
  loadStyles().then(() => { (document.documentElement || document.body).append(host); render(); });
}

function unmount() {
  if (!mounted) return;
  panel?.destroy();
  panel = null;
  host?.remove();
  host = null;
  shadow = null;
  refs = {};
  mounted = false;
}

function applyLook() {
  const root = refs.root;
  root.className = ['hush-root', ...(snapshot.classes || []).filter((name) => /^[a-z0-9-]+$/.test(name))].join(' ');
  if (!snapshot.magnify) root.classList.add('no-magnify');
  Object.entries(snapshot.dataset || {}).forEach(([key, value]) => {
    if (/^[a-zA-Z]+$/.test(key)) root.dataset[key] = String(value);
  });
  root.dataset.dockSide = 'bottom';
  root.removeAttribute('style');
  Object.entries(snapshot.vars || {}).forEach(([name, value]) => {
    if (/^--[a-z0-9-]+$/i.test(name) && !/url\(/i.test(String(value))) root.style.setProperty(name, String(value));
  });
  root.classList.toggle('dock-autohide', autoHideOn());
  root.classList.toggle('dock-visible', dockVisible);
  root.classList.toggle('is-fullscreen', !!document.fullscreenElement);
}

function itemLabel(item) {
  if (item.app === 'player') {
    const view = playerViewState;
    return view?.url && (view.title || view.label) ? `${t('Player')} · ${view.title || view.label}` : `${t('Player')} · ${t('Musik')}`;
  }
  if (item.app) return t(APP_LABELS[item.app] || item.title || '');
  if (item.kind === 'folder') return `${item.title} · ${t('Ordner')}`;
  let site = '';
  try { site = new URL(item.url).hostname.replace(/^www\./, ''); } catch {}
  return `${item.title} · ${site || t('Lesezeichen')}`;
}

function iconFor(item, size) {
  if (item.kind === 'link') {
    const wrap = itemIcon({ title: item.title, url: item.url, favIconUrl: item.favicon || '' }, size);
    if (item.darkFavicon) wrap.classList.add('is-dark-favicon');
    return wrap;
  }
  if (item.kind === 'folder') return itemIcon({ kind: 'folder' }, size);
  return itemIcon({ app: item.app }, size);
}

function render() {
  if (!refs.dock) return;
  useLanguage(snapshot.language);
  applyLook();
  const size = Number(snapshot.iconSize) || 46;
  refs.dock.innerHTML = '';
  refs.dock.style.setProperty('--dock-icon', `${size}px`);
  refs.dock.setAttribute('aria-label', 'Dock');
  const groups = (snapshot.groups || [])
    .map((group) => group.filter((item) => item.app !== 'player' || snapshot.playerEnabled !== false))
    .filter((group) => group.length);
  // Old snapshots may still contain the widgets button; it is gone now.
  groups.forEach((group) => {
    group.filter((item) => item.app !== 'widgets').forEach((item) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'dock-item';
      button.dataset.id = item.id;
      if (item.source === 'dock-pinned') button.classList.add('is-pinned');
      if (item.kind === 'link' && openHosts.has(hostKey(item.url))) button.classList.add('is-running');
      const label = itemLabel(item);
      button.setAttribute('aria-label', label);
      button.dataset.tooltip = label;
      button._item = item;
      const iconWrap = document.createElement('span');
      iconWrap.className = 'dock-item__icon';
      iconWrap.append(iconFor(item, size));
      button.append(iconWrap);
      const dot = document.createElement('span');
      dot.className = 'dock-item__dot';
      button.append(dot);
      if (item.app === 'player') {
        button.classList.add('dock-item--player');
        const eq = document.createElement('span');
        eq.className = 'dock-item__eq';
        eq.setAttribute('aria-hidden', 'true');
        for (let i = 0; i < 4; i += 1) eq.append(document.createElement('i'));
        button.append(eq);
      }
      refs.dock.append(button);
    });
  });
  appendPinButton(size);
  refs.gear.title = t('Dock-Optionen');
  refs.gear.setAttribute('aria-label', t('Dock-Optionen'));
  syncPlayerButton();
  syncVisibility();
}

// --- Pin the current page ----------------------------------------------------

function pageUrl(raw) {
  try {
    const url = new URL(raw);
    if (!/^https?:$/.test(url.protocol)) return '';
    url.hash = '';
    let text = url.href;
    if (url.pathname !== '/' && text.endsWith('/') && !url.search) text = text.slice(0, -1);
    else if (url.pathname === '/' && !url.search) text = `${url.origin}/`;
    return text;
  } catch {
    return '';
  }
}

function pinnedHere() {
  const here = pageUrl(location.href);
  return (snapshot.groups || []).some((group) => group.some((item) => item.source === 'dock-pinned' && item.url && pageUrl(item.url) === here));
}

let pinBusy = false;
function appendPinButton(size) {
  if (!pageUrl(location.href)) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'dock-item webdock-pin';
  const iconWrap = document.createElement('span');
  iconWrap.className = 'dock-item__icon';
  iconWrap.append(builtinIcon('pin', size));
  button.append(iconWrap);
  refs.dock.append(button);
  refs.pin = button;
  syncPinButton();
}

function syncPinButton() {
  const button = refs.pin;
  if (!button) return;
  const pinned = pinnedHere();
  button.classList.toggle('is-active', pinned);
  button.classList.toggle('is-busy', pinBusy);
  button.setAttribute('aria-pressed', String(pinned));
  const label = pinned ? t('Diese Seite vom Dock lösen') : t('Diese Seite im Dock anheften');
  button.dataset.tooltip = label;
  button.setAttribute('aria-label', label);
}

async function togglePin() {
  if (pinBusy) return;
  const url = pageUrl(location.href);
  if (!url) return;
  pinBusy = true;
  syncPinButton();
  const type = pinnedHere() ? 'hush:unpin-url' : 'hush:pin-url';
  const title = String(document.title || '').replace(/\s+/g, ' ').trim().slice(0, 80) || HOST;
  await send({ type, url, title });
  pinBusy = false;
  // The service worker updates the snapshot right away; render() follows.
  syncPinButton();
}

function hostKey(url) {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return ''; }
}

let openHosts = new Set();
function refreshOpenHosts() {
  send({ type: 'hush:tab-hosts' }).then((result) => {
    if (!result) return;
    openHosts = new Set(result.hosts || []);
    refs.dock?.querySelectorAll('.dock-item').forEach((button) => {
      const item = button._item;
      if (item?.kind === 'link') button.classList.toggle('is-running', openHosts.has(hostKey(item.url)));
    });
  });
}

// --- Visibility ------------------------------------------------------------

function blocked() {
  return prefs.disabled || prefs.blocked.includes(HOST) || hiddenForNow;
}

function syncVisibility() {
  if (blocked()) {
    unmount();
    return;
  }
  if (!mounted) mount();
}

// On websites the dock hides 25 % faster than on the Hush start screen
// (320 ms there), because it covers the page.
export const WEB_HIDE_DELAY = 240;

// The dock sits on top of the page, so pointing at something near the bottom
// of a website must never bring it up. Like the macOS Dock it only appears
// when the pointer reaches the very bottom edge (or leaves the window
// through it) – an element 20 px above the edge stays freely clickable.
//
// Slips make it stricter: if the dock came up and the pointer left again
// without touching an icon, or the page was clicked right after it hid, the
// user was aiming at the page. Then the edge gets thinner and the pointer has
// to rest there for a moment. Using the dock on purpose, or a quiet while,
// relaxes it again.
export const REVEAL_LEVELS = Object.freeze([
  { edge: 6, dwell: 0, exit: true },
  { edge: 4, dwell: 300, exit: false },
  { edge: 3, dwell: 700, exit: false }
]);
const KEEP_MARGIN = 14;
const QUICK_LEAVE_MS = 900;
const PAGE_CLICK_WINDOW_MS = 1500;
const RELAX_MS = 30000;

export function createRevealGuard(now = () => performance.now()) {
  let level = 0;
  let lastSlip = 0;
  let shownAt = 0;
  let touched = false;
  let hiddenAt = -Infinity;
  let slipCounted = false;

  function relax() {
    if (level > 0 && now() - lastSlip > RELAX_MS) {
      level -= 1;
      lastSlip = now();
    }
  }
  function slip() {
    if (slipCounted) return;
    slipCounted = true;
    level = Math.min(REVEAL_LEVELS.length - 1, level + 1);
    lastSlip = now();
  }
  return {
    get level() { relax(); return level; },
    rule() { relax(); return REVEAL_LEVELS[level]; },
    shown() { shownAt = now(); touched = false; slipCounted = false; },
    /** The pointer was on an icon (not just over the glass). */
    touched() { touched = true; },
    used() { level = 0; touched = true; },
    hidden({ quiet = false } = {}) {
      hiddenAt = now();
      if (!quiet && !touched && hiddenAt - shownAt < QUICK_LEAVE_MS) slip();
    },
    /** A click on the page; `nearDock` = in the lower part of the window. */
    pageClick(nearDock) {
      if (nearDock && now() - hiddenAt < PAGE_CLICK_WINDOW_MS) {
        slipCounted = false;
        slip();
      }
    },
    reset() { level = 0; lastSlip = 0; }
  };
}

const guard = createRevealGuard();
let dockVisible = false;
let hideTimer = 0;
let dwellTimer = 0;
let exitTimer = 0;
let lastPointer = { x: 0, y: 0, dy: 0 };

function autoHideOn() {
  return prefs.autoHide !== false;
}

function alive() {
  try { return !!chromeApi?.runtime?.id; } catch { return false; }
}

function holdOpen() {
  return !!(panel?.isOpen() || refs.menu?.classList.contains('is-open'));
}

function setDockVisible(visible, { quiet = false } = {}) {
  if (!refs.root) return;
  clearTimeout(hideTimer);
  clearTimeout(exitTimer);
  if (visible) {
    clearTimeout(dwellTimer);
    dwellTimer = 0;
    if (!dockVisible) guard.shown();
    dockVisible = true;
    refs.root.classList.add('dock-visible');
    refs.root.classList.remove('dock-leaving');
    return;
  }
  if (!dockVisible) return;
  // While it fades out it stays solid: a click that still lands on it is
  // meant for the dock (and brings it back), never for the page underneath.
  refs.root.classList.add('dock-leaving');
  hideTip();
  hideTimer = setTimeout(() => {
    dockVisible = false;
    refs.root?.classList.remove('dock-visible', 'dock-leaving');
    resetMagnify();
    guard.hidden({ quiet });
  }, WEB_HIDE_DELAY);
}

function atEdge(y, edge) {
  return y >= window.innerHeight - edge;
}

function overDock(x, y, margin) {
  const rect = refs.wrap?.getBoundingClientRect();
  if (!rect || !rect.width) return false;
  return x >= rect.left - margin && x <= rect.right + margin && y >= rect.top - margin && y <= rect.bottom + margin;
}

function onPointerMove(event) {
  if (!refs.root || !autoHideOn()) return;
  if (!alive()) { shutDown(); return; }
  lastPointer = { x: event.clientX, y: event.clientY, dy: event.clientY - lastPointer.y };
  if (holdOpen()) { setDockVisible(true); return; }
  if (dockVisible) {
    setDockVisible(overDock(event.clientX, event.clientY, KEEP_MARGIN) || atEdge(event.clientY, REVEAL_LEVELS[0].edge));
    return;
  }
  const rule = guard.rule();
  if (!atEdge(event.clientY, rule.edge)) {
    clearTimeout(dwellTimer);
    dwellTimer = 0;
    return;
  }
  if (!rule.dwell) { setDockVisible(true); return; }
  // Stricter mode: the pointer has to rest at the very edge for a moment.
  if (!dwellTimer) {
    dwellTimer = setTimeout(() => {
      dwellTimer = 0;
      if (atEdge(lastPointer.y, guard.rule().edge)) setDockVisible(true);
    }, rule.dwell);
  }
}

// The pointer left the window. Through the bottom edge (e.g. a browser
// window that ends above the screen edge) it counts as reaching the edge.
function onPageLeave(event) {
  clearTimeout(dwellTimer);
  dwellTimer = 0;
  if (!refs.root || !autoHideOn() || holdOpen()) return;
  const throughBottom = event && event.clientY >= window.innerHeight - 24 && lastPointer.dy >= 0;
  if (throughBottom && !dockVisible && guard.rule().exit) setDockVisible(true);
  if (!dockVisible) return;
  // Come back within a moment to use it; otherwise it goes away again.
  // Leaving the window is never counted as a slip.
  clearTimeout(exitTimer);
  exitTimer = setTimeout(() => {
    if (!overDock(lastPointer.x, lastPointer.y, KEEP_MARGIN)) setDockVisible(false, { quiet: true });
  }, throughBottom ? 1100 : 0);
}

function onPageClick(event) {
  if (!autoHideOn() || !refs.root) return;
  guard.pageClick(event.clientY >= window.innerHeight - 160);
}

let shutDownDone = false;
// Every page-level listener is registered with this signal, so shutting down
// removes all of them at once.
const life = new AbortController();
let storageListener = null;
function shutDown() {
  if (shutDownDone) return;
  shutDownDone = true;
  // The extension was reloaded or updated: this copy can't talk to it any
  // more. Remove everything quietly; the next page load brings a fresh copy.
  life.abort();
  clearTimeout(hideTimer);
  clearTimeout(dwellTimer);
  clearTimeout(exitTimer);
  try { if (storageListener) chromeApi.storage.onChanged.removeListener(storageListener); } catch {}
  try { panel?.close?.(); } catch {}
  try { closeEmbed({ instant: true }); } catch {}
  try { overlay?.destroy(); } catch {}
  try { unmount(); } catch {}
}

/** Runs an extension API call; a lost connection shuts the dock down quietly. */
function ext(fn, fallback = null) {
  if (shutDownDone) return fallback;
  if (!alive()) { shutDown(); return fallback; }
  try {
    return fn();
  } catch (error) {
    if (!alive() || /context invalidated/i.test(String(error?.message || error))) shutDown();
    return fallback;
  }
}

// --- Interaction -----------------------------------------------------------

function showTip(button) {
  const text = button?.dataset.tooltip;
  if (!text || !refs.tip) return;
  refs.tip.textContent = text;
  refs.tip.classList.add('is-visible');
  refs.tip.setAttribute('aria-hidden', 'false');
  const rect = button.getBoundingClientRect();
  const width = refs.tip.offsetWidth || 160;
  const left = Math.min(Math.max(rect.left + rect.width / 2, width / 2 + 8), window.innerWidth - width / 2 - 8);
  refs.tip.style.left = `${left}px`;
  refs.tip.style.top = `${Math.max(48, rect.top - 12)}px`;
}

function hideTip() {
  refs.tip?.classList.remove('is-visible');
  refs.tip?.setAttribute('aria-hidden', 'true');
}

function bounce(node) {
  if (!node || refs.root?.classList.contains('reduced-motion')) return;
  node.classList.remove('is-bouncing');
  void node.offsetWidth;
  node.classList.add('is-bouncing');
  setTimeout(() => node.classList.remove('is-bouncing'), 400);
}

function send(message) {
  // sendMessage throws synchronously (not as a rejected promise) once the
  // extension was reloaded, so it has to go through ext().
  return ext(() => chromeApi.runtime.sendMessage(message).catch((error) => {
    if (/context invalidated/i.test(String(error?.message || error))) shutDown();
    return null;
  }), Promise.resolve(null));
}

function activate(button, event) {
  guard.used();
  hideTip();
  bounce(button);
  if (button.classList.contains('webdock-pin')) { togglePin(); return; }
  const item = button._item;
  if (!item) return;
  if (item.app === 'player') { togglePlayer(); return; }
  // Explorer and settings open right here on the website, in a Hush window
  // over the page. Ctrl/Cmd or middle click still opens a Hush tab.
  const tab = event.button === 1 || event.metaKey || event.ctrlKey;
  if (item.app) {
    if (tab || !openEmbed(item.app)) send({ type: 'hush:open-app', app: item.app });
    return;
  }
  if (item.kind === 'folder') {
    if (tab || !openEmbed('finder', item.folderId ? { folder: item.folderId } : {})) send({ type: 'hush:open-app', app: 'finder' });
    return;
  }
  const newTab = event.button === 1 || event.metaKey || event.ctrlKey;
  send({ type: 'hush:open-url', url: item.url, newTab });
}

// ---------------------------------------------------------------------------
// Hush windows on websites: newtab.html?embed=<app> in a see-through frame.
// ---------------------------------------------------------------------------

const EMBED_APPS = new Set(['finder', 'settings', 'widgets', 'spaces']);
const EMBED_READY_TIMEOUT_MS = 6000;
let embed = null;

function extensionOrigin() {
  return ext(() => new URL(chromeApi.runtime.getURL('')).origin, '');
}

export function embedUrl(app, extra = {}) {
  if (!EMBED_APPS.has(app)) return '';
  const params = new URLSearchParams({ embed: app });
  Object.entries(extra).forEach(([key, value]) => {
    if (/^[a-z]+$/.test(key) && value) params.set(key, String(value).slice(0, 200));
  });
  return ext(() => chromeApi.runtime.getURL(`newtab.html?${params}`), '');
}

function openEmbed(app, extra = {}) {
  if (!refs.root || shutDownDone) return false;
  const url = embedUrl(app, extra);
  if (!url) return false;
  closeEmbed({ instant: true });
  const layer = document.createElement('div');
  layer.className = 'webdock-embed';
  const frame = document.createElement('iframe');
  frame.className = 'webdock-embed__frame';
  frame.title = 'Hush';
  frame.setAttribute('allowtransparency', 'true');
  frame.allow = 'clipboard-read; clipboard-write; fullscreen';
  frame.src = url;
  layer.append(frame);
  refs.root.prepend(layer);
  const origin = extensionOrigin();
  const onMessage = (event) => {
    if (event.source !== frame.contentWindow || event.origin !== origin) return;
    const type = event.data?.type;
    if (type === 'hush-embed:ready') {
      clearTimeout(embed?.timer);
      layer.classList.add('is-open');
    } else if (type === 'hush-embed:close') {
      closeEmbed();
    }
  };
  const onKey = (event) => { if (event.key === 'Escape' && !event.defaultPrevented) closeEmbed(); };
  window.addEventListener('message', onMessage);
  window.addEventListener('keydown', onKey, true);
  // Page blocked the frame or the extension is gone: open a Hush tab instead.
  const timer = setTimeout(() => {
    if (embed?.layer !== layer || layer.classList.contains('is-open')) return;
    closeEmbed({ instant: true });
    send({ type: 'hush:open-app', app });
  }, EMBED_READY_TIMEOUT_MS);
  embed = { layer, frame, onMessage, onKey, timer };
  setTimeout(() => { try { frame.focus(); } catch {} }, 60);
  return true;
}

function closeEmbed({ instant = false } = {}) {
  if (!embed) return;
  const { layer, onMessage, onKey, timer } = embed;
  embed = null;
  clearTimeout(timer);
  window.removeEventListener('message', onMessage);
  window.removeEventListener('keydown', onKey, true);
  if (instant || !layer.classList.contains('is-open')) { layer.remove(); return; }
  layer.classList.remove('is-open');
  layer.classList.add('is-leaving');
  setTimeout(() => layer.remove(), 240);
}

function magnify(x) {
  if (!snapshot.magnify || !refs.dock) return;
  const base = Number(snapshot.iconSize) || 46;
  refs.dock.querySelectorAll('.dock-item').forEach((button) => {
    const rect = button.getBoundingClientRect();
    const influence = Math.exp(-Math.pow(Math.abs(x - (rect.left + rect.width / 2)) / 92, 2));
    const scale = 1 + influence * 0.16;
    button.style.setProperty('--dock-scale', scale.toFixed(3));
    button.style.setProperty('--dock-lift', `${(-6 * influence).toFixed(1)}px`);
    button.style.setProperty('--dock-extra', `${((scale - 1) * base / 2).toFixed(1)}px`);
    button.style.zIndex = String(Math.round(10 + influence * 12));
  });
}

function resetMagnify() {
  refs.dock?.querySelectorAll('.dock-item').forEach((button) => {
    button.style.setProperty('--dock-scale', '1');
    button.style.setProperty('--dock-lift', '0px');
    button.style.setProperty('--dock-extra', '0px');
    button.style.zIndex = '';
  });
}

function closeMenu() {
  if (!refs.menu) return;
  refs.menu.classList.remove('is-open');
  refs.menu.setAttribute('aria-hidden', 'true');
  refs.gear.setAttribute('aria-expanded', 'false');
}

async function savePrefs(next) {
  prefs = sanitizeWebDockPrefs(next);
  await ext(() => chromeApi.storage.local.set({ [WEB_DOCK_PREFS_KEY]: prefs }).catch(() => {}));
}

function openMenu() {
  const entries = [
    {
      icon: 'eye',
      label: t('Auf dieser Website nie mehr anzeigen'),
      hint: HOST,
      action: () => savePrefs({ ...prefs, blocked: [...prefs.blocked, HOST] })
    },
    {
      icon: 'clock',
      label: t('Vorerst ausblenden'),
      hint: t('Erscheint beim nächsten Neuladen wieder'),
      action: () => { hiddenForNow = true; syncVisibility(); }
    },
    {
      icon: 'desktop',
      label: t('Auf keiner Website anzeigen'),
      hint: t('Nur noch auf dem Hush-Startbildschirm'),
      danger: true,
      action: () => savePrefs({ ...prefs, disabled: true })
    }
  ];
  const menu = refs.menu;
  menu.innerHTML = '';
  entries.forEach((entry) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `context-item${entry.danger ? ' context-item--danger' : ''}`;
    button.setAttribute('role', 'menuitem');
    button.append(iconEl(entry.icon, 'context-item__icon'));
    const label = document.createElement('span');
    label.className = 'context-item__label';
    label.textContent = entry.label;
    const hint = document.createElement('small');
    hint.className = 'context-item__hint';
    hint.textContent = entry.hint;
    label.append(hint);
    button.append(label);
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      closeMenu();
      entry.action();
    });
    menu.append(button);
  });
  menu.classList.add('is-open');
  menu.setAttribute('aria-hidden', 'false');
  refs.gear.setAttribute('aria-expanded', 'true');
  menu.style.visibility = 'hidden';
  requestAnimationFrame(() => {
    const gear = refs.gear.getBoundingClientRect();
    const rect = menu.getBoundingClientRect();
    menu.style.left = `${Math.min(Math.max(8, gear.right - rect.width), window.innerWidth - rect.width - 8)}px`;
    menu.style.top = `${Math.max(8, gear.top - rect.height - 8)}px`;
    menu.style.visibility = '';
    menu.querySelector('button')?.focus({ preventScroll: true });
  });
}

function bindDock() {
  refs.dock.addEventListener('click', (event) => {
    const button = event.target.closest('.dock-item');
    if (button) activate(button, event);
  });
  refs.dock.addEventListener('auxclick', (event) => {
    const button = event.target.closest('.dock-item');
    if (button && event.button === 1) { event.preventDefault(); activate(button, event); }
  });
  refs.dock.addEventListener('pointerover', (event) => {
    const button = event.target.closest('.dock-item');
    if (button) showTip(button);
  });
  refs.dock.addEventListener('pointerout', (event) => {
    if (!event.relatedTarget || !refs.dock.contains(event.relatedTarget)) hideTip();
  });
  refs.dock.addEventListener('pointermove', (event) => magnify(event.clientX));
  refs.dock.addEventListener('pointerleave', resetMagnify);
  refs.dock.addEventListener('pointerover', (event) => {
    if (event.target.closest('.dock-item')) guard.touched();
  });
  refs.gear.addEventListener('click', (event) => {
    guard.used();
    event.stopPropagation();
    hideTip();
    if (refs.menu.classList.contains('is-open')) closeMenu();
    else openMenu();
  });
  refs.root.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });
}

// --- Player ----------------------------------------------------------------

function playerButton() {
  return refs.dock?.querySelector('.dock-item--player') || null;
}

function syncPlayerButton() {
  const button = playerButton();
  if (!button) return;
  const view = playerViewState;
  button.classList.toggle('is-playing', !!view?.playing);
  button.classList.toggle('is-running', !!view?.url && view.status !== 'idle' && view.status !== 'empty');
  const label = itemLabel(button._item);
  button.dataset.tooltip = label;
  button.setAttribute('aria-label', label);
  // Web pages receive no measurements of the music, so the icon stays still –
  // no invented pulse.
  button.style.setProperty('--beat', '0');
  button.style.setProperty('--energy', '0');
}

function ensurePanel() {
  if (panel || !refs.root) return panel;
  client ||= createPlayerClient();
  panel = createPlayerPanel({
    mount: refs.root,
    client,
    t,
    fx: fxStore(),
    anchor: () => {
      const rect = playerButton()?.getBoundingClientRect();
      return rect && rect.width ? rect : null;
    },
    side: () => 'bottom',
    isToggle: (path) => path.some((node) => node?.classList?.contains?.('dock-item--player')),
    onClose: () => playerButton()?.classList.remove('is-open'),
    onChange: (view) => { playerViewState = view; syncPlayerButton(); }
  });
  return panel;
}

function togglePlayer() {
  const instance = ensurePanel();
  if (!instance) return;
  if (instance.isOpen()) { instance.close(); return; }
  playerButton()?.classList.add('is-open');
  instance.open();
}

let fx = null;
function fxStore() {
  fx ||= createFxStore();
  return fx;
}

// See-through music effect over this page (switched on in the player panel).
let overlay = null;
function watchPlayer() {
  client ||= createPlayerClient();
  overlay ||= createMusicOverlay({ fx: fxStore(), view: () => playerViewState, alive: () => alive() && !shutDownDone });
  client.ready.then(() => { playerViewState = playerView(client.snapshot()); syncPlayerButton(); overlay?.sync(); });
  client.subscribe((snap) => { playerViewState = playerView(snap); syncPlayerButton(); overlay?.sync(); });
  fxStore().ready.then(() => overlay?.sync());
}

// --- Start -----------------------------------------------------------------

async function start() {
  if (window.top !== window || !/^https?:$/.test(location.protocol)) return;
  const stored = await ext(() => chromeApi.storage.local.get([WEB_DOCK_SNAPSHOT_KEY, WEB_DOCK_PREFS_KEY]).catch(() => null));
  if (!stored || shutDownDone) return;
  if (stored[WEB_DOCK_SNAPSHOT_KEY]?.groups) snapshot = stored[WEB_DOCK_SNAPSHOT_KEY];
  prefs = sanitizeWebDockPrefs(stored[WEB_DOCK_PREFS_KEY]);
  storageListener = (changes, area) => {
    if (area !== 'local' || shutDownDone) return;
    if (!alive()) { shutDown(); return; }
    if (changes[WEB_DOCK_PREFS_KEY]) {
      prefs = sanitizeWebDockPrefs(changes[WEB_DOCK_PREFS_KEY].newValue);
      syncVisibility();
      if (refs.root) applyLook();
    }
    if (changes[WEB_DOCK_SNAPSHOT_KEY]?.newValue?.groups) {
      snapshot = changes[WEB_DOCK_SNAPSHOT_KEY].newValue;
      render();
      panel?.relocalize();
    }
  };
  ext(() => chromeApi.storage.onChanged.addListener(storageListener));
  watchPlayer();
  syncVisibility();
  refreshOpenHosts();
  // All page listeners check the connection first and are removed together
  // on shutdown.
  const on = (target, type, fn, options = {}) => target.addEventListener(type, (event) => {
    if (shutDownDone) return;
    if (!alive()) { shutDown(); return; }
    fn(event);
  }, { ...options, signal: life.signal });
  on(document, 'visibilitychange', () => {
    overlay?.sync();
    if (!document.hidden) refreshOpenHosts();
  });
  on(document, 'fullscreenchange', () => refs.root?.classList.toggle('is-fullscreen', !!document.fullscreenElement));
  on(window, 'pointermove', onPointerMove, { passive: true });
  on(window, 'resize', () => panel?.reposition());
  on(document, 'mouseout', (event) => { if (!event.relatedTarget) onPageLeave(event); });
  on(window, 'blur', () => onPageLeave(null));
  on(document, 'pointerdown', (event) => {
    if (host && event.composedPath().includes(host)) return;
    onPageClick(event);
    if (refs.menu?.classList.contains('is-open')) closeMenu();
  }, { capture: true });
  // Back/forward cache: a page restored after an extension reload is orphaned.
  on(window, 'pageshow', () => {});
}

if (globalThis.chrome?.runtime?.id) start().catch(() => {});
