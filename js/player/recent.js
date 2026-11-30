// "Zuletzt gespielt": the most recently played tracks, newest first.
//
// In the extension the service worker records every track that starts
// playing (it sees the player even when no Hush tab is open). In the local
// preview the page records it itself. The list lives in chrome.storage.local
// (or localStorage) as { limit, items } so every Hush page, the widget and the
// dock player show the same list.

export const RECENT_KEY = 'hush-player:recent';
export const RECENT_MAX = 40;
export const RECENT_MIN = 3;
export const RECENT_DEFAULT = 10;

const chromeApi = globalThis.chrome;

const cleanUrl = (value) => {
  try {
    const url = new URL(String(value || ''));
    return /^https?:$/.test(url.protocol) ? url.href.slice(0, 2000) : '';
  } catch {
    return '';
  }
};

export function clampRecentLimit(value) {
  const n = Math.round(Number(value));
  return Number.isFinite(n) ? Math.min(RECENT_MAX, Math.max(RECENT_MIN, n)) : RECENT_DEFAULT;
}

function cleanEntry(entry) {
  const url = cleanUrl(entry?.url);
  if (!url) return null;
  return {
    url,
    title: String(entry.title || '').slice(0, 140),
    artist: String(entry.artist || '').slice(0, 100),
    thumb: cleanUrl(entry.thumb),
    at: Number.isFinite(Number(entry.at)) ? Number(entry.at) : 0
  };
}

/** @returns {{limit: number, items: Array<{url,title,artist,thumb,at}>}} */
export function sanitizeRecent(raw) {
  const limit = clampRecentLimit(raw?.limit ?? RECENT_DEFAULT);
  const seen = new Set();
  const items = [];
  for (const entry of Array.isArray(raw?.items) ? raw.items : []) {
    const clean = cleanEntry(entry);
    if (!clean || seen.has(clean.url)) continue;
    seen.add(clean.url);
    items.push(clean);
    if (items.length >= limit) break;
  }
  return { limit, items };
}

/**
 * Puts a track at the front of the list (moving it there if it was already
 * in it). Missing title/artist/cover are taken from the older entry, so a
 * track keeps its name while the new metadata is still loading.
 */
export function pushRecent(store, entry, now = Date.now()) {
  const current = sanitizeRecent(store);
  const clean = cleanEntry({ ...entry, at: now });
  if (!clean) return current;
  const old = current.items.find((item) => item.url === clean.url);
  const merged = {
    ...clean,
    title: clean.title || old?.title || '',
    artist: clean.artist || old?.artist || '',
    thumb: clean.thumb || old?.thumb || ''
  };
  const items = [merged, ...current.items.filter((item) => item.url !== clean.url)].slice(0, current.limit);
  return { limit: current.limit, items };
}

export function sameRecent(a, b) {
  return JSON.stringify(sanitizeRecent(a)) === JSON.stringify(sanitizeRecent(b));
}

/** Entry for the track a player view shows, or null. */
export function recentEntryFromView(v) {
  if (!v?.url) return null;
  return { url: v.url, title: v.title || '', artist: v.artist || '', thumb: v.thumbnail || '' };
}

/** Pages: read, follow and edit the list. */
export function createRecentStore() {
  const ext = (() => {
    try { return !!(chromeApi?.runtime?.id && chromeApi.storage?.local); } catch { return false; }
  })();
  const alive = () => {
    try { return !!chromeApi.runtime?.id; } catch { return false; }
  };
  let current = sanitizeRecent(null);
  const listeners = new Set();
  const notify = () => listeners.forEach((fn) => { try { fn(current); } catch {} });

  const ready = (async () => {
    try {
      if (ext) {
        const stored = await chromeApi.storage.local.get(RECENT_KEY);
        current = sanitizeRecent(stored[RECENT_KEY]);
      } else {
        current = sanitizeRecent(JSON.parse(localStorage.getItem(RECENT_KEY) || 'null'));
      }
    } catch {}
    notify();
  })();

  if (ext) {
    const onChanged = (changes, area) => {
      if (!alive()) {
        try { chromeApi.storage.onChanged.removeListener(onChanged); } catch {}
        return;
      }
      if (area !== 'local' || !changes[RECENT_KEY]) return;
      current = sanitizeRecent(changes[RECENT_KEY].newValue);
      notify();
    };
    try { chromeApi.storage.onChanged.addListener(onChanged); } catch {}
  } else {
    try {
      window.addEventListener('storage', (event) => {
        if (event.key !== RECENT_KEY) return;
        try { current = sanitizeRecent(JSON.parse(event.newValue || 'null')); } catch {}
        notify();
      });
    } catch {}
  }

  async function write(next) {
    current = sanitizeRecent(next);
    notify();
    try {
      if (ext) {
        if (alive()) await chromeApi.storage.local.set({ [RECENT_KEY]: current });
      } else {
        localStorage.setItem(RECENT_KEY, JSON.stringify(current));
      }
    } catch {}
  }

  return {
    ready,
    /** True when this page itself has to record what plays (no extension). */
    recordsHere: !ext,
    get: () => current,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    setLimit(limit) {
      const value = clampRecentLimit(limit);
      return write({ limit: value, items: current.items.slice(0, value) });
    },
    record(entry) {
      const next = pushRecent(current, entry);
      if (next.items[0] && current.items[0]
        && JSON.stringify({ ...next.items[0], at: 0 }) === JSON.stringify({ ...current.items[0], at: 0 })) return Promise.resolve();
      return write(next);
    },
    remove(url) {
      return write({ ...current, items: current.items.filter((item) => item.url !== url) });
    },
    clear() {
      return write({ ...current, items: [] });
    }
  };
}
