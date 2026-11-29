// The music widget on the Hush desktop: what's playing, with a record that
// turns with the actual playback position (33⅓ rpm, stops when paused, jumps
// when you seek), a glow that follows the measured loudness, favourites and
// the usual controls. It drives the same player as the dock and the panel.

import { playerView } from './client.js';
import { PLAYER_ICONS } from './panel.js';

const S = (body) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const ICONS = {
  ...PLAYER_ICONS,
  heart: S('<path d="M12 19.6s-7.4-4.4-7.4-9.9A4.1 4.1 0 0 1 12 7.5a4.1 4.1 0 0 1 7.4 2.2c0 5.5-7.4 9.9-7.4 9.9Z"/>'),
  heartOn: S('<path d="M12 19.6s-7.4-4.4-7.4-9.9A4.1 4.1 0 0 1 12 7.5a4.1 4.1 0 0 1 7.4 2.2c0 5.5-7.4 9.9-7.4 9.9Z" fill="currentColor"/>'),
  list: S('<path d="M4.5 7h11M4.5 12h11M4.5 17h7"/><path d="M17.5 14.2v5.6l4-2.8-4-2.8Z" fill="currentColor" stroke="none"/>'),
  more: S('<circle cx="5.5" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.3" fill="currentColor" stroke="none"/>'),
  back: S('<path d="m14.5 5.5-6 6.5 6 6.5"/>')
};

export const MUSIC_WIDGET_SIZE = Object.freeze({ w: 468, h: 214 });
const RPM_MS = 60000 / (100 / 3); // one turn at 33⅓ rpm = 1.8 s
const MAX_FAVORITES = 24;

function formatTime(ms) {
  const total = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

const safeUrl = (value) => {
  try {
    const url = new URL(String(value || ''));
    return /^https?:$/.test(url.protocol) ? url.href.slice(0, 2000) : '';
  } catch {
    return '';
  }
};

/** Cleans stored widget data (favourites). */
export function sanitizeMusicWidgetData(data) {
  const list = Array.isArray(data?.favorites) ? data.favorites : [];
  const seen = new Set();
  const favorites = [];
  for (const entry of list) {
    const url = safeUrl(entry?.url);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    favorites.push({
      url,
      title: String(entry.title || '').slice(0, 140),
      artist: String(entry.artist || '').slice(0, 100),
      thumb: safeUrl(entry.thumb)
    });
    if (favorites.length >= MAX_FAVORITES) break;
  }
  return { favorites };
}

function button(action, icon, extra = '') {
  return `<button type="button" class="mw-btn ${extra}" data-music-action="${action}">${ICONS[icon]}</button>`;
}

/** Static skeleton; createMusicWidgets() fills it in. */
export function musicWidgetMarkup() {
  return `
    <div class="mw" data-widget-role="drag">
      <div class="mw-main">
        <div class="mw-top">
          <div class="mw-meta">
            <strong class="mw-title"></strong>
            <small class="mw-sub"></small>
          </div>
          ${button('more', 'more', 'mw-btn--ghost')}
        </div>
        <div class="mw-tools">
          ${button('like', 'heart', 'mw-btn--tool mw-like')}
          ${button('loop', 'loop', 'mw-btn--tool mw-loop')}
          ${button('list', 'list', 'mw-btn--tool mw-list-toggle')}
          ${button('volume', 'volume', 'mw-btn--tool mw-volume')}
        </div>
        <div class="mw-progress">
          <input class="mw-seek" type="range" min="0" max="1000" step="1" value="0" data-music-role="seek">
          <div class="mw-times"><span data-music-role="elapsed">0:00</span><span data-music-role="total">0:00</span></div>
        </div>
        <div class="mw-transport">
          ${button('prev', 'prev', 'mw-btn--round')}
          ${button('play', 'play', 'mw-btn--round mw-btn--play')}
          ${button('next', 'next', 'mw-btn--round')}
        </div>
        <div class="mw-favs" hidden>
          <div class="mw-favs-head">
            ${button('list', 'back', 'mw-btn--ghost')}
            <strong data-music-role="favs-title"></strong>
          </div>
          <div class="mw-favs-list" data-music-role="favs"></div>
        </div>
      </div>
      <div class="mw-deck" aria-hidden="true">
        <div class="mw-well">
          <div class="mw-disc">
            <div class="mw-grooves"></div>
            <div class="mw-label">
              <img class="mw-cover" alt="" referrerpolicy="no-referrer" hidden>
              <span class="mw-label-icon">${ICONS.note}</span>
            </div>
            <span class="mw-spindle"></span>
            <div class="mw-sheen"></div>
          </div>
          <div class="mw-arm"><i></i></div>
        </div>
      </div>
    </div>`;
}

/**
 * @param {object} options
 * @param {HTMLElement} options.layer      The widget layer (event delegation).
 * @param {() => object|null} options.client  Player client, or null while the player is off.
 * @param {{latest: Function}} [options.feed] Audio measurements (for the glow).
 * @param {(s: string) => string} options.t
 * @param {() => void} options.openPanel   Opens the full player panel.
 * @param {(id: string) => object|null} options.getData  Widget data by widget id.
 * @param {(id: string, data: object) => void} options.setData  Stores widget data.
 * @param {() => boolean} [options.reducedMotion]
 */
export function createMusicWidgets(options) {
  const t = options.t || ((s) => s);
  const { layer } = options;
  let raf = 0;
  let lastText = 0;
  let glow = 0;
  let lastFrame = 0;
  let seeking = null;
  let lastVolume = 70;

  const nodes = () => Array.from(layer.querySelectorAll('.hush-widget--music'));
  const view = () => {
    const client = options.client();
    return client ? playerView(client.snapshot()) : null;
  };
  const send = (cmd, payload) => options.client()?.send(cmd, payload);

  function favoritesOf(node) {
    return sanitizeMusicWidgetData(options.getData(node.dataset.widgetId)).favorites;
  }

  function accent(v) {
    const c = Array.isArray(v?.palette) && v.palette[0];
    if (!c) return '';
    return `hsl(${Math.round(c.h)} ${Math.round(Math.min(0.85, c.s) * 100)}% ${Math.round(Math.max(0.55, Math.min(0.75, c.l)) * 100)}%)`;
  }

  function renderNode(node, v) {
    const $ = (sel) => node.querySelector(sel);
    const has = !!v?.url;
    const off = !options.client();
    node.classList.toggle('is-playing', !!v?.playing);
    node.classList.toggle('is-empty', !has);
    const color = accent(v);
    if (color) node.style.setProperty('--mw-accent', color);
    else node.style.removeProperty('--mw-accent');

    $('.mw-title').textContent = off ? t('Player ist aus') : has ? (v.title || v.label || t('Wird geladen …')) : t('Keine Musik');
    const sub = [];
    if (has) {
      if (v.artist) sub.push(v.artist);
      sub.push(v.label);
    }
    $('.mw-sub').textContent = off ? t('Tippe auf Play, um ihn einzuschalten') : has ? sub.join(' · ') : t('Tippe auf Play und füge einen Link ein');

    const cover = $('.mw-cover');
    if (v?.thumbnail && cover.getAttribute('src') !== v.thumbnail) {
      cover.hidden = true;
      cover.onload = () => { cover.hidden = false; };
      cover.onerror = () => { cover.hidden = true; };
      cover.src = v.thumbnail;
    } else if (!v?.thumbnail) {
      cover.hidden = true;
      cover.removeAttribute('src');
    }

    const caps = v?.caps || {};
    const play = $('[data-music-action="play"]');
    play.innerHTML = ICONS[v?.playing ? 'pause' : 'play'];
    setLabel(play, v?.playing ? 'Pause' : 'Abspielen');
    const prev = $('[data-music-action="prev"]');
    const next = $('[data-music-action="next"]');
    prev.disabled = !has || !caps.seek;
    next.disabled = !has || !caps.skip;
    setLabel(prev, 'Zurück');
    setLabel(next, 'Weiter');

    const loop = $('[data-music-action="loop"]');
    loop.classList.toggle('is-active', !!v?.loop);
    loop.disabled = !has;
    loop.setAttribute('aria-pressed', v?.loop ? 'true' : 'false');
    setLabel(loop, 'Wiederholen');

    const liked = has && favoritesOf(node).some((f) => f.url === v.url);
    const like = $('[data-music-action="like"]');
    like.innerHTML = ICONS[liked ? 'heartOn' : 'heart'];
    like.classList.toggle('is-active', liked);
    like.disabled = !has;
    setLabel(like, liked ? 'Aus Favoriten entfernen' : 'Zu Favoriten');

    setLabel($('.mw-list-toggle'), 'Favoriten');
    setLabel($('[data-music-action="more"]'), 'Player öffnen');

    const volume = $('[data-music-action="volume"]');
    const vol = v ? v.volume : 0;
    if (vol > 0) lastVolume = vol;
    volume.innerHTML = ICONS[vol > 0 ? 'volume' : 'mute'];
    volume.disabled = !has || caps.volume === false;
    volume.title = `${t('Lautstärke')}: ${Math.round(vol)} % – ${t('Klicken: Ton aus/an · Scrollen: lauter/leiser')}`;
    volume.setAttribute('aria-label', volume.title);

    $('.mw-seek').setAttribute('aria-label', t('Position'));
    $('[data-music-role="favs-title"]').textContent = t('Favoriten');
    renderProgress(node, v);
    renderSpin(node, v);
    if (!node.querySelector('.mw-favs').hidden) renderFavorites(node);
  }

  function setLabel(el, text) {
    const label = t(text);
    el.title = label;
    el.setAttribute('aria-label', label);
  }

  function renderProgress(node, v) {
    const seek = node.querySelector('.mw-seek');
    const duration = v?.duration || 0;
    const position = seeking?.node === node ? seeking.ms : (v?.position || 0);
    seek.disabled = !duration || !v?.caps?.seek;
    if (seeking?.node !== node) seek.value = String(duration ? Math.round((position / duration) * 1000) : 0);
    seek.style.setProperty('--progress', `${duration ? Math.min(100, (position / duration) * 100) : 0}%`);
    node.querySelector('[data-music-role="elapsed"]').textContent = formatTime(position);
    node.querySelector('[data-music-role="total"]').textContent = duration ? formatTime(duration) : '–:––';
  }

  function renderSpin(node, v) {
    if (options.reducedMotion?.()) return;
    // The record turns with the real playback position.
    const angle = ((v?.position || 0) / RPM_MS) * 360 % 360;
    node.style.setProperty('--mw-spin', `${angle.toFixed(2)}deg`);
  }

  function renderFavorites(node) {
    const list = node.querySelector('[data-music-role="favs"]');
    const favorites = favoritesOf(node);
    const current = view()?.url;
    list.innerHTML = '';
    if (!favorites.length) {
      const empty = document.createElement('p');
      empty.className = 'mw-favs-empty';
      empty.textContent = t('Noch keine Favoriten – tippe beim Hören auf das Herz.');
      list.append(empty);
      return;
    }
    favorites.forEach((fav) => {
      const row = document.createElement('div');
      row.className = 'mw-fav';
      row.classList.toggle('is-current', fav.url === current);
      const playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.className = 'mw-fav-play';
      playBtn.dataset.musicAction = 'fav-play';
      playBtn.dataset.url = fav.url;
      const art = document.createElement('span');
      art.className = 'mw-fav-art';
      if (fav.thumb) {
        const img = document.createElement('img');
        img.alt = '';
        img.referrerPolicy = 'no-referrer';
        img.src = fav.thumb;
        img.onerror = () => img.remove();
        art.append(img);
      }
      const text = document.createElement('span');
      text.className = 'mw-fav-text';
      const title = document.createElement('strong');
      title.textContent = fav.title || fav.url;
      const artist = document.createElement('small');
      artist.textContent = fav.artist;
      text.append(title, artist);
      playBtn.append(art, text);
      playBtn.title = t('Abspielen');
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'mw-btn mw-fav-remove';
      remove.dataset.musicAction = 'fav-remove';
      remove.dataset.url = fav.url;
      remove.innerHTML = ICONS.close;
      setLabel(remove, 'Aus Favoriten entfernen');
      row.append(playBtn, remove);
      list.append(row);
    });
  }

  function toggleLike(node) {
    const v = view();
    if (!v?.url) return;
    const data = sanitizeMusicWidgetData(options.getData(node.dataset.widgetId));
    const index = data.favorites.findIndex((f) => f.url === v.url);
    if (index >= 0) data.favorites.splice(index, 1);
    else data.favorites.unshift({ url: v.url, title: v.title || v.label || '', artist: v.artist || '', thumb: v.thumbnail || '' });
    options.setData(node.dataset.widgetId, sanitizeMusicWidgetData(data));
    sync();
  }

  function removeFavorite(node, url) {
    const data = sanitizeMusicWidgetData(options.getData(node.dataset.widgetId));
    data.favorites = data.favorites.filter((f) => f.url !== url);
    options.setData(node.dataset.widgetId, data);
    renderFavorites(node);
    sync();
  }

  function onClick(event) {
    const target = event.target.closest('[data-music-action]');
    const node = target?.closest('.hush-widget--music');
    if (!target || !node || target.disabled) return;
    const action = target.dataset.musicAction;
    const v = view();
    if (action === 'play') {
      if (!options.client() || !v?.url) { options.openPanel(); return; }
      send(v.playing ? 'pause' : 'play');
    } else if (action === 'prev') send('prev');
    else if (action === 'next') send('next');
    else if (action === 'loop') send('loop', { value: !v?.loop });
    else if (action === 'like') toggleLike(node);
    else if (action === 'more') options.openPanel();
    else if (action === 'volume') {
      if (!v) return;
      if (v.volume > 0) { lastVolume = v.volume; send('volume', { value: 0 }); }
      else send('volume', { value: lastVolume || 70 });
    } else if (action === 'list') {
      const favs = node.querySelector('.mw-favs');
      favs.hidden = !favs.hidden;
      node.classList.toggle('is-favs', !favs.hidden);
      if (!favs.hidden) renderFavorites(node);
    } else if (action === 'fav-play') {
      send('load', { url: target.dataset.url });
    } else if (action === 'fav-remove') {
      removeFavorite(node, target.dataset.url);
    }
  }

  function onInput(event) {
    if (event.target.dataset?.musicRole !== 'seek') return;
    const node = event.target.closest('.hush-widget--music');
    const v = view();
    if (!node || !v?.duration) return;
    seeking = { node, ms: (Number(event.target.value) / 1000) * v.duration };
    renderProgress(node, v);
  }

  function onChange(event) {
    if (event.target.dataset?.musicRole !== 'seek') return;
    const v = view();
    if (seeking && v?.duration) send('seek', { ms: seeking.ms });
    seeking = null;
  }

  function onWheel(event) {
    const target = event.target.closest('[data-music-action="volume"]');
    if (!target || target.disabled) return;
    event.preventDefault();
    const v = view();
    if (!v) return;
    const step = event.deltaY < 0 ? 5 : -5;
    send('volume', { value: Math.max(0, Math.min(100, Math.round(v.volume + step))) });
  }

  layer.addEventListener('click', onClick);
  layer.addEventListener('input', onInput);
  layer.addEventListener('change', onChange);
  layer.addEventListener('wheel', onWheel, { passive: false });

  // While music plays: turn the record every frame, update the times a few
  // times a second, and let the glow follow the measured loudness.
  function frame(now) {
    raf = 0;
    const list = nodes();
    const v = view();
    if (!list.length || !v?.playing || document.hidden) {
      glow = 0;
      list.forEach((node) => node.style.setProperty('--mw-level', '0'));
      return;
    }
    const dt = lastFrame ? Math.min(100, now - lastFrame) : 16;
    lastFrame = now;
    const level = options.feed?.latest?.()?.level || 0;
    glow += (level - glow) * (1 - Math.exp(-dt / (level > glow ? 40 : 220)));
    const text = now - lastText > 250;
    if (text) lastText = now;
    list.forEach((node) => {
      renderSpin(node, v);
      node.style.setProperty('--mw-level', glow.toFixed(3));
      if (text) renderProgress(node, v);
    });
    raf = requestAnimationFrame(frame);
  }

  function sync() {
    const list = nodes();
    if (!list.length) return;
    const v = view();
    list.forEach((node) => renderNode(node, v));
    if (v?.playing && !raf && !document.hidden) {
      lastFrame = 0;
      raf = requestAnimationFrame(frame);
    }
  }

  document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });

  return { sync };
}
