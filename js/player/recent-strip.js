// A row of recently played tracks: three at a time, with a button on each
// side that slides to the previous / next three. Used by the music widget
// (when nothing is playing) and, smaller, by the dock player panel.

const S = (body) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const ICON_PREV = S('<path d="m14.5 6-6 6 6 6"/>');
const ICON_NEXT = S('<path d="m9.5 6 6 6-6 6"/>');
const ICON_NOTE = S('<path d="M9 17.5V5.8l10-2.3v11.7"/><circle cx="6.6" cy="17.6" r="2.4"/><circle cx="16.6" cy="15.3" r="2.4"/>');
const ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.6v12.8a.8.8 0 0 0 1.2.7l10.2-6.4a.8.8 0 0 0 0-1.4L9.2 4.9A.8.8 0 0 0 8 5.6Z" fill="currentColor"/></svg>';

export const RECENT_PER_PAGE = 3;

function hue(text) {
  let h = 0;
  for (let i = 0; i < text.length; i += 1) h = (h * 31 + text.charCodeAt(i)) % 360;
  return h;
}

/**
 * @param {object} options
 * @param {'md'|'sm'} [options.size]
 * @param {(s: string) => string} [options.t]
 * @param {(url: string) => void} options.onPlay
 * @param {boolean} [options.heading] Show the "Zuletzt gespielt" heading.
 */
export function createRecentStrip(options) {
  const t = options.t || ((s) => s);
  const root = document.createElement('div');
  root.className = `rs rs--${options.size || 'md'}`;
  root.innerHTML = `
    ${options.heading ? '<div class="rs-head"><span class="rs-heading"></span><span class="rs-count"></span></div>' : ''}
    <div class="rs-row">
      <button type="button" class="rs-nav" data-rs="prev">${ICON_PREV}</button>
      <div class="rs-viewport"><div class="rs-track"></div></div>
      <button type="button" class="rs-nav" data-rs="next">${ICON_NEXT}</button>
    </div>`;
  const track = root.querySelector('.rs-track');
  const prev = root.querySelector('[data-rs="prev"]');
  const next = root.querySelector('[data-rs="next"]');
  const heading = root.querySelector('.rs-heading');
  const count = root.querySelector('.rs-count');
  let items = [];
  let page = 0;
  let signature = '';

  const pages = () => Math.max(1, Math.ceil(items.length / RECENT_PER_PAGE));

  function place() {
    page = Math.min(Math.max(0, page), pages() - 1);
    track.style.setProperty('--rs-page', String(page));
    prev.disabled = page <= 0;
    next.disabled = page >= pages() - 1;
    root.classList.toggle('is-single', pages() <= 1);
    if (count) count.textContent = pages() > 1 ? `${page + 1} / ${pages()}` : '';
    // Only the visible tiles can be reached with Tab.
    Array.from(track.children).forEach((tile, index) => {
      const visible = Math.floor(index / RECENT_PER_PAGE) === page;
      tile.tabIndex = visible ? 0 : -1;
      tile.setAttribute('aria-hidden', visible ? 'false' : 'true');
    });
  }

  function tile(entry) {
    const node = document.createElement('button');
    node.type = 'button';
    node.className = 'rs-tile';
    node.dataset.rsUrl = entry.url;
    const art = document.createElement('span');
    art.className = 'rs-art';
    art.style.setProperty('--rs-hue', String(hue(entry.title || entry.url)));
    art.innerHTML = `<span class="rs-art-icon">${ICON_NOTE}</span><span class="rs-play">${ICON_PLAY}</span>`;
    if (entry.thumb) {
      const img = document.createElement('img');
      img.alt = '';
      img.referrerPolicy = 'no-referrer';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.src = entry.thumb;
      img.onerror = () => img.remove();
      art.prepend(img);
    }
    const title = document.createElement('span');
    title.className = 'rs-title';
    title.textContent = entry.title || entry.url.replace(/^https?:\/\/(www\.)?/, '');
    const artist = document.createElement('span');
    artist.className = 'rs-artist';
    artist.textContent = entry.artist || '';
    node.append(art, title, artist);
    const label = [entry.title, entry.artist].filter(Boolean).join(' – ') || entry.url;
    node.title = `${t('Abspielen')}: ${label}`;
    node.setAttribute('aria-label', node.title);
    return node;
  }

  function relabel() {
    if (heading) heading.textContent = t('Zuletzt gespielt');
    prev.title = t('Vorherige');
    next.title = t('Nächste');
    prev.setAttribute('aria-label', prev.title);
    next.setAttribute('aria-label', next.title);
    root.setAttribute('role', 'group');
    root.setAttribute('aria-label', t('Zuletzt gespielt'));
  }

  root.addEventListener('click', (event) => {
    const nav = event.target.closest('[data-rs]');
    if (nav) {
      event.stopPropagation();
      page += nav.dataset.rs === 'next' ? 1 : -1;
      place();
      return;
    }
    const target = event.target.closest('.rs-tile');
    if (target) {
      event.stopPropagation();
      options.onPlay?.(target.dataset.rsUrl);
    }
  });
  // Swipe sideways with a trackpad / Shift+wheel to page.
  let wheelLock = 0;
  root.addEventListener('wheel', (event) => {
    const dx = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : (event.shiftKey ? event.deltaY : 0);
    if (!dx || pages() <= 1) return;
    event.preventDefault();
    const now = performance.now();
    if (now < wheelLock || Math.abs(dx) < 8) return;
    wheelLock = now + 380;
    page += dx > 0 ? 1 : -1;
    place();
  }, { passive: false });

  relabel();

  return {
    element: root,
    /** @param {Array<{url,title,artist,thumb}>} list */
    update(list) {
      const next = Array.isArray(list) ? list : [];
      const sig = JSON.stringify(next.map((e) => [e.url, e.title, e.artist, e.thumb]));
      if (sig === signature) return;
      const keepFirst = items[page * RECENT_PER_PAGE]?.url;
      signature = sig;
      items = next;
      track.replaceChildren(...items.map(tile));
      // Stay on the page that showed the same track, otherwise go back to the start.
      const index = keepFirst ? items.findIndex((e) => e.url === keepFirst) : -1;
      page = index >= 0 ? Math.floor(index / RECENT_PER_PAGE) : 0;
      place();
    },
    count: () => items.length,
    relocalize() {
      relabel();
      signature = '';
      this.update(items);
    },
    reset() { page = 0; place(); }
  };
}
