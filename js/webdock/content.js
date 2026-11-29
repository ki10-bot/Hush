// The Hush dock on every website. Loaded by js/webdock/loader.js.
//
// It renders the snapshot Hush publishes (same items, same look) inside a
// closed shadow root, styled by Hush's own stylesheet. The only addition is the
// small gear at the top-right corner with the options for hiding the dock.
// Icons arrive as data URLs, so the page never sees which sites are in the dock.

import { itemIcon, iconEl } from '../icons.js';
import { t, useLanguage } from '../i18n.js';
import { createPlayerClient, playerView } from '../player/client.js';
import { createPlayerPanel } from '../player/panel.js';
import { WEB_DOCK_PREFS_KEY, WEB_DOCK_SNAPSHOT_KEY, sanitizeWebDockPrefs } from './bridge.js';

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
      { id: 'app:widgets', kind: 'app', app: 'widgets', title: 'Widgets', source: 'dock-app' },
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
.hush-root .dock-wrap { pointer-events: auto; }
.hush-root.is-hidden .dock-wrap, .hush-root.is-hidden .hush-player { display: none !important; }
.hush-root.is-fullscreen .dock-wrap { display: none !important; }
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
.context-menu.webdock-menu { position: fixed; min-width: 260px; }
.context-menu.webdock-menu .context-item__hint { display: block; font-size: 10px; opacity: .55; margin-top: 2px; white-space: normal; }
.context-menu.webdock-menu .context-item { align-items: flex-start; height: auto; padding-top: 7px; padding-bottom: 7px; }
`;

async function loadStyles() {
  let text = '';
  try {
    const response = await fetch(chromeApi.runtime.getURL('styles.css'));
    text = scopeCss(await response.text());
  } catch {}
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

function mount() {
  if (mounted) return;
  mounted = true;
  host = document.createElement('hush-dock');
  shadow = host.attachShadow({ mode: 'closed' });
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
  root.classList.toggle('dock-autohide', !!snapshot.autoHide);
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
  groups.forEach((group, index) => {
    if (index) {
      const sep = document.createElement('div');
      sep.className = 'dock-separator';
      refs.dock.append(sep);
    }
    group.forEach((item) => {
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
  refs.gear.title = t('Dock-Optionen');
  refs.gear.setAttribute('aria-label', t('Dock-Optionen'));
  syncPlayerButton();
  syncVisibility();
}

function hostKey(url) {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return ''; }
}

let openHosts = new Set();
function refreshOpenHosts() {
  chromeApi.runtime.sendMessage({ type: 'hush:tab-hosts' }).then((result) => {
    openHosts = new Set(result?.hosts || []);
    refs.dock?.querySelectorAll('.dock-item').forEach((button) => {
      const item = button._item;
      if (item?.kind === 'link') button.classList.toggle('is-running', openHosts.has(hostKey(item.url)));
    });
  }).catch(() => {});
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

let dockVisible = false;
let hideTimer = 0;
function setDockVisible(visible) {
  if (!refs.root) return;
  clearTimeout(hideTimer);
  if (visible) {
    dockVisible = true;
    refs.root.classList.add('dock-visible');
    return;
  }
  hideTimer = setTimeout(() => {
    dockVisible = false;
    refs.root?.classList.remove('dock-visible');
  }, 320);
}

function onPointerMove(event) {
  if (!refs.root || !snapshot.autoHide) return;
  if (panel?.isOpen() || refs.menu?.classList.contains('is-open')) { setDockVisible(true); return; }
  const near = event.clientY >= window.innerHeight - 64;
  let over = false;
  if (dockVisible) {
    const rect = refs.wrap.getBoundingClientRect();
    over = event.clientX >= rect.left - 48 && event.clientX <= rect.right + 48 && event.clientY >= rect.top - 48;
  }
  setDockVisible(near || over);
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
  return chromeApi.runtime.sendMessage(message).catch(() => null);
}

function activate(button, event) {
  const item = button._item;
  if (!item) return;
  hideTip();
  bounce(button);
  if (item.app === 'player') { togglePlayer(); return; }
  if (item.app) { send({ type: 'hush:open-app', app: item.app }); return; }
  if (item.kind === 'folder') { send({ type: 'hush:open-app', app: 'finder' }); return; }
  const newTab = event.button === 1 || event.metaKey || event.ctrlKey;
  send({ type: 'hush:open-url', url: item.url, newTab });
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
  await chromeApi.storage.local.set({ [WEB_DOCK_PREFS_KEY]: prefs });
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
  refs.gear.addEventListener('click', (event) => {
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
  // Without audio analysis the icon follows a gentle pulse while playing.
  button.style.setProperty('--beat', view?.playing ? '.6' : '0');
  button.style.setProperty('--energy', view?.playing ? '.8' : '0');
}

function ensurePanel() {
  if (panel || !refs.root) return panel;
  client ||= createPlayerClient();
  panel = createPlayerPanel({
    mount: refs.root,
    client,
    t,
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

function watchPlayer() {
  client ||= createPlayerClient();
  client.ready.then(() => { playerViewState = playerView(client.snapshot()); syncPlayerButton(); });
  client.subscribe((snap) => { playerViewState = playerView(snap); syncPlayerButton(); });
}

// --- Start -----------------------------------------------------------------

async function start() {
  if (window.top !== window || !/^https?:$/.test(location.protocol)) return;
  const stored = await chromeApi.storage.local.get([WEB_DOCK_SNAPSHOT_KEY, WEB_DOCK_PREFS_KEY]);
  if (stored[WEB_DOCK_SNAPSHOT_KEY]?.groups) snapshot = stored[WEB_DOCK_SNAPSHOT_KEY];
  prefs = sanitizeWebDockPrefs(stored[WEB_DOCK_PREFS_KEY]);
  chromeApi.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    if (changes[WEB_DOCK_PREFS_KEY]) {
      prefs = sanitizeWebDockPrefs(changes[WEB_DOCK_PREFS_KEY].newValue);
      syncVisibility();
    }
    if (changes[WEB_DOCK_SNAPSHOT_KEY]?.newValue?.groups) {
      snapshot = changes[WEB_DOCK_SNAPSHOT_KEY].newValue;
      render();
      panel?.relocalize();
    }
  });
  watchPlayer();
  syncVisibility();
  refreshOpenHosts();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshOpenHosts(); });
  document.addEventListener('fullscreenchange', () => refs.root?.classList.toggle('is-fullscreen', !!document.fullscreenElement));
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('resize', () => panel?.reposition());
  document.addEventListener('pointerdown', (event) => {
    if (!refs.menu?.classList.contains('is-open')) return;
    if (event.composedPath().includes(host)) return;
    closeMenu();
  }, true);
}

start().catch(() => {});
