// Hush side of the dock on websites: publishes a snapshot of the dock that the
// content script renders, and reads/writes where the dock may appear.

import { api, IS_EXTENSION } from '../platform.js';

export const WEB_DOCK_SNAPSHOT_KEY = 'hush-webdock:snapshot';
export const WEB_DOCK_PREFS_KEY = 'hush-webdock:prefs';

const chromeApi = globalThis.chrome;
const HAS_STORAGE = !!(chromeApi?.runtime?.id && chromeApi?.storage?.local);
const faviconCache = new Map();

export function sanitizeWebDockPrefs(raw) {
  const blocked = Array.isArray(raw?.blocked)
    ? [...new Set(raw.blocked.map((host) => String(host || '').trim().toLowerCase()).filter((host) => /^[a-z0-9.-]{1,253}$/.test(host)))].slice(0, 500)
    : [];
  return { disabled: raw?.disabled === true, autoHide: raw?.autoHide !== false, blocked };
}

export async function readWebDockPrefs() {
  try {
    if (HAS_STORAGE) {
      const stored = await chromeApi.storage.local.get(WEB_DOCK_PREFS_KEY);
      return sanitizeWebDockPrefs(stored[WEB_DOCK_PREFS_KEY]);
    }
    return sanitizeWebDockPrefs(JSON.parse(localStorage.getItem(WEB_DOCK_PREFS_KEY) || '{}'));
  } catch {
    return sanitizeWebDockPrefs({});
  }
}

const prefListeners = new Set();
export async function writeWebDockPrefs(prefs) {
  const clean = sanitizeWebDockPrefs(prefs);
  if (HAS_STORAGE) {
    await chromeApi.storage.local.set({ [WEB_DOCK_PREFS_KEY]: clean });
  } else {
    try { localStorage.setItem(WEB_DOCK_PREFS_KEY, JSON.stringify(clean)); } catch {}
    prefListeners.forEach((fn) => fn(clean));
  }
  return clean;
}

export function onWebDockPrefsChange(fn) {
  if (HAS_STORAGE) {
    const listener = (changes, area) => {
      if (area === 'local' && changes[WEB_DOCK_PREFS_KEY]) fn(sanitizeWebDockPrefs(changes[WEB_DOCK_PREFS_KEY].newValue));
    };
    chromeApi.storage.onChanged.addListener(listener);
    return () => chromeApi.storage.onChanged.removeListener(listener);
  }
  prefListeners.add(fn);
  return () => prefListeners.delete(fn);
}

// Same check as icons.js: dark, colourless favicons get shown in white.
function isDarkMonochrome(ctx, size) {
  const data = ctx.getImageData(0, 0, size, size).data;
  let luminance = 0;
  let count = 0;
  let colorful = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 24) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    luminance += 0.2126 * r + 0.7152 * g + 0.0722 * b;
    if (Math.max(r, g, b) - Math.min(r, g, b) > 40) colorful += 1;
    count += 1;
  }
  if (!count) return false;
  return luminance / count < 92 && colorful / count < 0.12;
}

// The browser's own favicon cache is same-origin for Hush, so it can be turned
// into a data URL. Websites then never see requests for the user's sites.
function faviconData(url) {
  if (faviconCache.has(url)) return faviconCache.get(url);
  const promise = new Promise((resolve) => {
    const src = api.faviconUrl(url, 64);
    if (!src) { resolve(null); return; }
    const img = new Image();
    img.decoding = 'async';
    const timer = setTimeout(() => resolve(null), 3000);
    img.onload = () => {
      clearTimeout(timer);
      try {
        const size = 64;
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = size;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, size, size);
        resolve({ data: canvas.toDataURL('image/png'), dark: isDarkMonochrome(ctx, size) });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => { clearTimeout(timer); resolve(null); };
    img.src = src;
  });
  faviconCache.set(url, promise);
  if (faviconCache.size > 200) faviconCache.delete(faviconCache.keys().next().value);
  return promise;
}

let publishToken = 0;
export async function publishWebDock(snapshot) {
  if (!HAS_STORAGE || !IS_EXTENSION) return;
  const token = ++publishToken;
  const groups = await Promise.all(snapshot.groups.map((group) => Promise.all(group.map(async (item) => {
    if (item.kind !== 'link' || !item.url) return item;
    const icon = await faviconData(item.url);
    return { ...item, favicon: icon?.data || '', darkFavicon: !!icon?.dark };
  }))));
  if (token !== publishToken) return;
  try {
    await chromeApi.storage.local.set({ [WEB_DOCK_SNAPSHOT_KEY]: { ...snapshot, groups } });
  } catch (error) {
    console.warn('Hush: Web-Dock konnte nicht gespeichert werden.', error);
  }
}
