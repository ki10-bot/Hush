// Turns a pasted music link into something the Hush player can embed.
// Supported: YouTube (videos, playlists, Shorts, live), YouTube Music,
// Spotify (track, album, playlist, artist, episode, show), SoundCloud
// (tracks and sets) and direct audio files (.mp3, .m4a, .ogg, …).

export const PLAYER_SOURCES = Object.freeze({
  youtube: 'YouTube',
  ytmusic: 'YouTube Music',
  spotify: 'Spotify',
  soundcloud: 'SoundCloud',
  audio: 'Audio'
});

export const EMBED_ORIGINS = Object.freeze({
  youtube: 'https://www.youtube-nocookie.com',
  spotify: 'https://open.spotify.com',
  soundcloud: 'https://w.soundcloud.com'
});

const YT_ID = /^[\w-]{11}$/;
const YT_LIST = /^[\w-]{10,64}$/;
const SPOTIFY_ID = /^[A-Za-z0-9]{22}$/;
const SPOTIFY_TYPES = new Set(['track', 'album', 'playlist', 'artist', 'episode', 'show']);
const AUDIO_EXT = /\.(mp3|m4a|aac|ogg|oga|opus|wav|flac|webm)$/i;

function toUrl(raw) {
  const text = String(raw || '').trim();
  if (!text || text.length > 2048) return null;
  try {
    return new URL(/^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`);
  } catch {
    return null;
  }
}

function parseStart(value) {
  if (!value) return 0;
  if (/^\d+$/.test(value)) return Number(value);
  const match = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.exec(value);
  if (!match) return 0;
  return (Number(match[1] || 0) * 3600) + (Number(match[2] || 0) * 60) + Number(match[3] || 0);
}

function parseYouTube(url) {
  const host = url.hostname.replace(/^(www|m)\./, '');
  const music = host === 'music.youtube.com';
  let video = '';
  if (host === 'youtu.be') {
    video = url.pathname.split('/')[1] || '';
  } else if (['youtube.com', 'music.youtube.com', 'youtube-nocookie.com'].includes(host)) {
    const parts = url.pathname.split('/').filter(Boolean);
    if (parts[0] === 'watch') video = url.searchParams.get('v') || '';
    else if (['shorts', 'embed', 'live', 'v'].includes(parts[0])) video = parts[1] || '';
    else if (parts[0] !== 'playlist') return null;
  } else {
    return null;
  }
  const list = url.searchParams.get('list') || '';
  const cleanVideo = YT_ID.test(video) ? video : '';
  const cleanList = YT_LIST.test(list) ? list : '';
  if (!cleanVideo && !cleanList) return null;
  const start = parseStart(url.searchParams.get('t') || url.searchParams.get('start') || '');
  const canonical = new URL(music ? 'https://music.youtube.com/' : 'https://www.youtube.com/');
  if (cleanVideo) {
    canonical.pathname = '/watch';
    canonical.searchParams.set('v', cleanVideo);
    if (cleanList) canonical.searchParams.set('list', cleanList);
  } else {
    canonical.pathname = '/playlist';
    canonical.searchParams.set('list', cleanList);
  }
  return {
    source: 'youtube',
    label: music ? PLAYER_SOURCES.ytmusic : PLAYER_SOURCES.youtube,
    kind: cleanList ? 'playlist' : 'video',
    id: cleanVideo,
    list: cleanList,
    start,
    url: canonical.toString(),
    key: `yt:${cleanVideo || cleanList}`
  };
}

function parseSpotify(url) {
  let type = '';
  let id = '';
  if (url.protocol === 'spotify:') {
    [type, id] = url.pathname.split(':');
  } else {
    if (url.hostname !== 'open.spotify.com' && url.hostname !== 'play.spotify.com') return null;
    const parts = url.pathname.split('/').filter(Boolean).filter((part) => !/^intl-[a-z]{2}/i.test(part));
    if (parts[0] === 'embed') parts.shift();
    [type, id] = parts;
  }
  if (!SPOTIFY_TYPES.has(type) || !SPOTIFY_ID.test(id || '')) return null;
  return {
    source: 'spotify',
    label: PLAYER_SOURCES.spotify,
    kind: ['track', 'episode'].includes(type) ? 'track' : 'playlist',
    type,
    id,
    url: `https://open.spotify.com/${type}/${id}`,
    key: `sp:${type}:${id}`
  };
}

function parseSoundCloud(url) {
  const host = url.hostname.replace(/^(www|m)\./, '');
  if (host === 'on.soundcloud.com') return { error: 'shortlink' };
  if (host !== 'soundcloud.com') return null;
  const parts = url.pathname.split('/').filter(Boolean);
  if (parts.length < 2) return null;
  const reserved = new Set(['discover', 'search', 'stream', 'upload', 'you', 'charts', 'pages', 'settings', 'messages', 'notifications']);
  if (reserved.has(parts[0])) return null;
  const isSet = parts[1] === 'sets' && parts.length >= 3;
  const clean = `https://soundcloud.com/${parts.slice(0, isSet ? 3 : 2).map(encodeURIComponent).join('/')}`;
  return {
    source: 'soundcloud',
    label: PLAYER_SOURCES.soundcloud,
    kind: isSet ? 'playlist' : 'track',
    url: clean,
    key: `sc:${clean.slice(23)}`
  };
}

function parseAudio(url) {
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
  if (!AUDIO_EXT.test(url.pathname)) return null;
  const name = decodeURIComponent(url.pathname.split('/').pop() || 'Audio').replace(AUDIO_EXT, '');
  return {
    source: 'audio',
    label: PLAYER_SOURCES.audio,
    kind: 'track',
    title: name.slice(0, 120),
    url: url.toString(),
    key: `au:${url.host}${url.pathname}`
  };
}

// Returns { ok: true, link } or { ok: false, error: 'empty' | 'unsupported' | 'shortlink' }.
export function parsePlayerLink(raw) {
  if (!String(raw || '').trim()) return { ok: false, error: 'empty' };
  const url = toUrl(raw);
  if (!url) return { ok: false, error: 'unsupported' };
  const link = parseYouTube(url) || parseSpotify(url) || parseSoundCloud(url) || parseAudio(url);
  if (!link) return { ok: false, error: 'unsupported' };
  if (link.error) return { ok: false, error: link.error };
  return { ok: true, link };
}

export function embedUrl(link, { origin = '', autoplay = false, startAt = 0 } = {}) {
  if (link.source === 'youtube') {
    const query = new URLSearchParams({
      enablejsapi: '1',
      playsinline: '1',
      rel: '0',
      controls: '0',
      iv_load_policy: '3',
      autoplay: autoplay ? '1' : '0'
    });
    if (origin) query.set('origin', origin);
    if (link.list) query.set('list', link.list);
    const start = Math.floor((startAt || 0) / 1000) || link.start || 0;
    if (start && link.id) query.set('start', String(start));
    return `${EMBED_ORIGINS.youtube}/embed/${link.id || 'videoseries'}?${query}`;
  }
  if (link.source === 'spotify') {
    return `${EMBED_ORIGINS.spotify}/embed/${link.type}/${link.id}?utm_source=generator&theme=0`;
  }
  if (link.source === 'soundcloud') {
    const query = new URLSearchParams({
      url: link.url,
      auto_play: autoplay ? 'true' : 'false',
      visual: 'false',
      show_artwork: 'false',
      hide_related: 'true',
      show_comments: 'false',
      show_user: 'true',
      show_reposts: 'false',
      show_teaser: 'false',
      single_active: 'false'
    });
    return `${EMBED_ORIGINS.soundcloud}/player/?${query}`;
  }
  return link.url;
}

export function oembedUrl(link) {
  if (link.source === 'youtube') return `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(link.url.replace('music.youtube.com', 'www.youtube.com'))}`;
  if (link.source === 'spotify') return `https://open.spotify.com/oembed?url=${encodeURIComponent(link.url)}`;
  if (link.source === 'soundcloud') return `https://soundcloud.com/oembed?format=json&url=${encodeURIComponent(link.url)}`;
  return '';
}

// Tempo is remembered per song: a whole playlist shares one link key, so its
// songs are told apart by the track id (or title) the player reports.
export function trackKeyFor(state) {
  const key = String(state?.key || '');
  if (!key) return '';
  if (state.kind !== 'playlist') return key;
  const track = String(state.trackId || state.title || '').slice(0, 80);
  return track ? `${key}#${track}` : key;
}
