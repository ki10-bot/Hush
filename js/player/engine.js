// The Hush player engine. It hosts exactly one embedded player at a time and
// drives it through the service's own postMessage protocol, so no third-party
// script ever runs in Hush:
//   YouTube     – enablejsapi postMessage API (play, pause, skip, seek, volume, loop)
//   SoundCloud  – Widget API messages (play, pause, skip, seek, volume)
//   Spotify     – embed iframe-API messages (play, pause, seek; no volume or skip)
//   Audio files – a plain <audio> element
// It runs inside the offscreen document (extension) or directly in the page
// (local preview without extension APIs).

import { parsePlayerLink, embedUrl, EMBED_ORIGINS } from './links.js';

const CAPS = Object.freeze({
  youtube: { volume: true, seek: true, skip: true, loop: true },
  soundcloud: { volume: true, seek: true, skip: true, loop: true },
  spotify: { volume: false, seek: true, skip: false, loop: true },
  audio: { volume: true, seek: true, skip: false, loop: true }
});

const YT_STATES = { [-1]: 'loading', 0: 'ended', 1: 'playing', 2: 'paused', 3: 'buffering', 5: 'paused' };
const YT_EMBED_BLOCKED = new Set([101, 150, 153]);

function finite(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function text(value) {
  return typeof value === 'string' && value ? value.slice(0, 200) : '';
}

export function createPlayerHost(container, emit, options = {}) {
  const origin = options.origin || globalThis.location?.origin || '';
  let engine = null;
  let state = blankState();

  function blankState() {
    return {
      url: '', source: '', label: '', kind: '', key: '',
      status: 'idle', position: 0, duration: 0, title: '', artist: '', trackId: '',
      index: -1, count: 0, caps: { volume: false, seek: false, skip: false, loop: false },
      error: '', preview: false, volume: 70, loop: false
    };
  }

  function update(patch, force = false) {
    const before = state;
    state = { ...state, ...patch };
    // positionAt is when `position` was true. Other updates must not
    // re-stamp an old position, or listeners would think time stood still.
    if (patch.position !== undefined) state.positionAt = patch.positionAt || Date.now();
    else if (before.status !== 'playing' || !before.positionAt) state.positionAt = Date.now();
    const important = force
      || before.status !== state.status
      || before.title !== state.title
      || before.trackId !== state.trackId
      || before.artist !== state.artist
      || before.error !== state.error
      || before.index !== state.index
      || before.preview !== state.preview
      || Math.abs((before.duration || 0) - (state.duration || 0)) > 1500
      || Math.abs((before.position || 0) - (state.position || 0)) > 4000;
    emit?.({ ...state }, important);
  }

  function destroy() {
    engine?.destroy();
    engine = null;
    container.textContent = '';
  }

  function load(rawUrl, opts = {}) {
    const parsed = parsePlayerLink(rawUrl);
    if (!parsed.ok) {
      update({ error: parsed.error }, true);
      return { ok: false, error: parsed.error };
    }
    destroy();
    const link = parsed.link;
    const volume = Math.round(Math.min(100, Math.max(0, Number(opts.volume ?? state.volume ?? 70))));
    const loop = !!(opts.loop ?? state.loop);
    state = {
      ...blankState(),
      url: link.url, source: link.source, label: link.label, kind: link.kind, key: link.key,
      title: link.title || '', caps: { ...CAPS[link.source] }, status: 'loading', volume, loop
    };
    const ctx = {
      link, origin, container, volume, loop,
      autoplay: opts.autoplay !== false,
      startAt: Math.max(0, Number(opts.startAt) || 0),
      update,
      get state() { return state; }
    };
    if (link.source === 'youtube') engine = youtubeEngine(ctx);
    else if (link.source === 'soundcloud') engine = soundcloudEngine(ctx);
    else if (link.source === 'spotify') engine = spotifyEngine(ctx);
    else engine = audioEngine(ctx);
    update({}, true);
    return { ok: true };
  }

  function command(cmd, payload = {}) {
    if (cmd === 'load') return load(payload.url, payload);
    if (cmd === 'stop') {
      destroy();
      state = { ...blankState(), volume: state.volume, loop: state.loop };
      update({}, true);
      return { ok: true };
    }
    if (cmd === 'volume') {
      const volume = Math.round(Math.min(100, Math.max(0, Number(payload.value) || 0)));
      state.volume = volume;
      engine?.volume(volume);
      update({ volume }, true);
      return { ok: true };
    }
    if (cmd === 'loop') {
      state.loop = !!payload.value;
      engine?.loop(state.loop);
      update({ loop: state.loop }, true);
      return { ok: true };
    }
    if (!engine) return { ok: false, error: 'empty' };
    if (cmd === 'play') engine.play();
    else if (cmd === 'pause') engine.pause();
    else if (cmd === 'toggle') (state.status === 'playing' || state.status === 'buffering' ? engine.pause() : engine.play());
    else if (cmd === 'next') engine.next();
    else if (cmd === 'prev') engine.prev();
    else if (cmd === 'seek') engine.seek(Math.max(0, Number(payload.ms) || 0));
    else return { ok: false, error: 'unknown' };
    return { ok: true };
  }

  return {
    command,
    getState: () => ({ ...state, positionAt: state.positionAt || Date.now() }),
    hasTrack: () => !!engine,
    destroy
  };
}

function makeFrame(ctx, src) {
  const frame = document.createElement('iframe');
  frame.allow = 'autoplay; encrypted-media';
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.title = 'Hush Player';
  frame.width = '480';
  frame.height = '270';
  frame.src = src;
  // Until the embed has loaded, the frame still shows about:blank with the
  // extension's origin; posting to it then only produces console errors.
  frame._hushLoaded = false;
  frame.addEventListener('load', () => { frame._hushLoaded = true; });
  ctx.container.append(frame);
  return frame;
}

function sender(frame, embedOrigin) {
  return (message) => {
    if (!frame._hushLoaded || !frame.contentWindow) return;
    try { frame.contentWindow.postMessage(message, embedOrigin); } catch {}
  };
}

function listen(frame, embedOrigin, onMessage) {
  const handler = (event) => {
    if (event.source !== frame.contentWindow || event.origin !== embedOrigin) return;
    onMessage(event.data);
  };
  window.addEventListener('message', handler);
  return () => window.removeEventListener('message', handler);
}

// Starting can take a while (first load of the embed, an ad, a slow
// machine), and some players refuse the very first play() call. So Hush is
// patient: it asks again several times, then – where the player supports it –
// starts muted and turns the sound on as soon as it runs. Only if nothing
// works does it report "blocked".
const AUTOPLAY_RETRIES = [2, 4, 10, 13];  // seconds
const AUTOPLAY_MUTED_AT = 7;
const AUTOPLAY_GIVE_UP = 16;
function watchAutoplay(ctx, isPlaying, retry, mutedStart) {
  let seconds = 0;
  const timer = setInterval(() => {
    if (isPlaying()) { clearInterval(timer); return; }
    seconds += 1;
    if (mutedStart && seconds === AUTOPLAY_MUTED_AT) mutedStart();
    else if (AUTOPLAY_RETRIES.includes(seconds)) retry();
    // Still loading on a slow connection: keep waiting a little longer.
    if (seconds >= AUTOPLAY_GIVE_UP && !(ctx.state.status === 'buffering' && seconds < 30)) {
      clearInterval(timer);
      if (!isPlaying() && ctx.state.status !== 'error') ctx.update({ status: 'paused', error: 'autoplay' }, true);
    }
  }, 1000);
  return () => clearInterval(timer);
}

function youtubeEngine(ctx) {
  const embedOrigin = EMBED_ORIGINS.youtube;
  const frame = makeFrame(ctx, embedUrl(ctx.link, { origin: ctx.origin, autoplay: ctx.autoplay, startAt: ctx.startAt }));
  const isList = !!ctx.link.list;
  let heard = false;
  let wantPlay = ctx.autoplay;
  let skipTimer = 0;
  let stopAutoplay = () => {};
  let mutedStart = false;     // started muted as a fallback, sound still to be turned on
  let muted = null;           // last mute state reported by the player
  let soundCheck = 0;
  const send = sender(frame, embedOrigin);
  const post = (func, args = []) => send(JSON.stringify({ event: 'command', func, args, id: 1, channel: 'widget' }));
  const startMuted = () => {
    mutedStart = true;
    post('mute');
    post('playVideo');
  };
  // Once a muted fallback start runs: sound on. If the browser keeps it
  // muted, don't play silently – pause and say so.
  const soundOn = () => {
    if (!mutedStart) return;
    mutedStart = false;
    post('unMute');
    post('setVolume', [ctx.volume]);
    clearTimeout(soundCheck);
    soundCheck = setTimeout(() => {
      if (muted === true || !['playing', 'buffering'].includes(ctx.state.status)) {
        post('pauseVideo');
        ctx.update({ status: 'paused', error: 'autoplay' }, true);
      }
    }, 2500);
  };
  const hello = () => send(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }));

  let helloTimer = 0;
  frame.addEventListener('load', () => {
    heard = false;
    let tries = 0;
    clearInterval(helloTimer);
    helloTimer = setInterval(() => {
      if (heard || ++tries > 60) { clearInterval(helloTimer); return; }
      hello();
    }, 250);
  });

  function settle() {
    heard = true;
    post('unMute');
    post('setVolume', [ctx.volume]);
    if (isList) post('setLoop', [ctx.state.loop]);
    if (wantPlay) {
      post('playVideo');
      stopAutoplay = watchAutoplay(ctx, () => ctx.state.status === 'playing', () => post('playVideo'), startMuted);
    }
  }

  const unlisten = listen(frame, embedOrigin, (raw) => {
    if (typeof raw !== 'string' || raw.length > 200_000) return;
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }
    if (!heard && (msg.event === 'initialDelivery' || msg.event === 'infoDelivery' || msg.event === 'onReady')) settle();
    if (msg.event === 'onError') {
      const code = Number(msg.info);
      ctx.update({ status: 'error', error: YT_EMBED_BLOCKED.has(code) ? 'embed' : 'gone' });
      clearTimeout(skipTimer);
      if (isList) skipTimer = setTimeout(() => post('nextVideo'), 3000);
      return;
    }
    if (msg.event !== 'infoDelivery' && msg.event !== 'initialDelivery') return;
    const info = msg.info && typeof msg.info === 'object' ? msg.info : {};
    const patch = {};
    if (finite(info.currentTime)) {
      patch.position = Math.round(info.currentTime * 1000);
      // When YouTube says when it sampled the time, use that: the beat clock
      // of the visuals is only as good as this timestamp.
      const sampled = Number(info.currentTimeLastUpdated_) * 1000;
      if (finite(sampled) && sampled > 0 && Math.abs(Date.now() - sampled) < 2000) patch.positionAt = Math.round(sampled);
    }
    if (finite(info.duration) && info.duration > 0) patch.duration = Math.round(info.duration * 1000);
    if (typeof info.muted === 'boolean') muted = info.muted;
    if (typeof info.playerState === 'number' && YT_STATES[info.playerState]) {
      patch.status = YT_STATES[info.playerState];
      if (patch.status === 'playing') { patch.error = ''; stopAutoplay(); soundOn(); }
    }
    const data = info.videoData && typeof info.videoData === 'object' ? info.videoData : null;
    if (data) {
      if (text(data.title)) patch.title = text(data.title);
      if (text(data.author)) patch.artist = text(data.author);
      if (typeof data.video_id === 'string' && /^[\w-]{6,20}$/.test(data.video_id)) patch.trackId = data.video_id;
    }
    if (Array.isArray(info.playlist)) patch.count = info.playlist.length;
    if (typeof info.playlistIndex === 'number') patch.index = info.playlistIndex;
    if (patch.status === 'ended' && ctx.state.loop && !isList) {
      post('seekTo', [0, true]);
      post('playVideo');
      patch.status = 'buffering';
    }
    if (Object.keys(patch).length) ctx.update(patch);
  });

  return {
    play() {
      wantPlay = true;
      if (muted) post('unMute');
      post('playVideo');
      if (ctx.state.error === 'autoplay') {
        stopAutoplay();
        stopAutoplay = watchAutoplay(ctx, () => ctx.state.status === 'playing', () => post('playVideo'), startMuted);
      }
    },
    pause() { wantPlay = false; mutedStart = false; stopAutoplay(); clearTimeout(soundCheck); post('pauseVideo'); },
    next() { if (isList) post('nextVideo'); else post('seekTo', [(ctx.state.position + 30000) / 1000, true]); },
    prev() {
      if (isList && ctx.state.position < 3000) post('previousVideo');
      else post('seekTo', [0, true]);
    },
    seek(ms) { post('seekTo', [ms / 1000, true]); ctx.update({ position: ms }); },
    volume(v) { ctx.volume = v; post('setVolume', [v]); },
    loop(on) { if (isList) post('setLoop', [on]); },
    destroy() { clearInterval(helloTimer); clearTimeout(skipTimer); clearTimeout(soundCheck); stopAutoplay(); unlisten(); frame.remove(); }
  };
}

function soundcloudEngine(ctx) {
  const embedOrigin = EMBED_ORIGINS.soundcloud;
  const frame = makeFrame(ctx, embedUrl(ctx.link, { autoplay: ctx.autoplay }));
  const isSet = ctx.link.kind === 'playlist';
  let wantPlay = ctx.autoplay;
  let ready = false;
  let finishTimer = 0;
  let stopAutoplay = () => {};
  const send = sender(frame, embedOrigin);
  const post = (method, value) => send(JSON.stringify(value === undefined ? { method } : { method, value }));

  frame.addEventListener('load', () => {
    // Ask for "ready" in case the widget only announces it to listeners.
    post('addEventListener', 'ready');
  });

  function settle() {
    if (ready) return;
    ready = true;
    ['playProgress', 'play', 'pause', 'finish', 'error'].forEach((name) => post('addEventListener', name));
    post('setVolume', ctx.volume);
    post('getCurrentSound');
    if (wantPlay) {
      post('play');
      if (ctx.startAt > 1000) setTimeout(() => post('seekTo', ctx.startAt), 600);
      stopAutoplay = watchAutoplay(ctx, () => ctx.state.status === 'playing', () => post('play'));
    } else {
      ctx.update({ status: 'paused' });
    }
  }

  const unlisten = listen(frame, embedOrigin, (raw) => {
    if (typeof raw !== 'string' || raw.length > 200_000) return;
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }
    const value = msg.value && typeof msg.value === 'object' ? msg.value : {};
    if (msg.method === 'ready') { settle(); return; }
    if (msg.method === 'playProgress') {
      if (finite(value.currentPosition)) ctx.update({ position: Math.round(value.currentPosition), status: 'playing' });
      return;
    }
    if (msg.method === 'play') {
      stopAutoplay();
      ctx.update({ status: 'playing', error: '' });
      post('getCurrentSound');
      post('getCurrentSoundIndex');
      if (isSet) post('getSounds');
      return;
    }
    if (msg.method === 'pause') { ctx.update({ status: 'paused' }); return; }
    if (msg.method === 'error') { ctx.update({ status: 'error', error: 'gone' }); return; }
    if (msg.method === 'finish') {
      clearTimeout(finishTimer);
      finishTimer = setTimeout(() => {
        if (ctx.state.status === 'playing') return; // a set moved on by itself
        if (ctx.state.loop) {
          if (isSet) post('skip', 0);
          else post('seekTo', 0);
          post('play');
        } else {
          ctx.update({ status: 'ended' });
        }
      }, 1200);
      return;
    }
    if (msg.method === 'getCurrentSound') {
      const user = value.user && typeof value.user === 'object' ? value.user : {};
      const patch = {};
      if (text(value.title)) patch.title = text(value.title);
      if (text(user.username)) patch.artist = text(user.username);
      if (finite(value.duration) && value.duration > 0) patch.duration = Math.round(value.duration);
      if (finite(value.id)) patch.trackId = String(value.id);
      ctx.update(patch);
      return;
    }
    if (msg.method === 'getCurrentSoundIndex' && finite(msg.value)) ctx.update({ index: msg.value });
    if (msg.method === 'getSounds' && Array.isArray(msg.value)) ctx.update({ count: msg.value.length });
  });

  return {
    play() { wantPlay = true; post('play'); },
    pause() { wantPlay = false; stopAutoplay(); post('pause'); },
    next() { post('next'); },
    prev() { if (ctx.state.position > 3000 || !isSet) post('seekTo', 0); else post('prev'); },
    seek(ms) { post('seekTo', ms); ctx.update({ position: ms }); },
    volume(v) { ctx.volume = v; post('setVolume', v); },
    loop() {},
    destroy() { clearTimeout(finishTimer); stopAutoplay(); unlisten(); frame.remove(); }
  };
}

function spotifyEngine(ctx) {
  const embedOrigin = EMBED_ORIGINS.spotify;
  const frame = makeFrame(ctx, embedUrl(ctx.link));
  let wantPlay = ctx.autoplay;
  let started = false;
  let lastPosition = 0;
  let wasPlaying = false;
  let stopAutoplay = () => {};
  const post = sender(frame, embedOrigin);

  const unlisten = listen(frame, embedOrigin, (msg) => {
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'ready') {
      post({ command: 'load_complete_ack' });
      if (wantPlay) {
        post({ command: 'play' });
        started = true;
        if (ctx.startAt > 1000) setTimeout(() => post({ command: 'seek', timestamp: Math.round(ctx.startAt / 1000) }), 700);
        stopAutoplay = watchAutoplay(ctx, () => ctx.state.status === 'playing', () => post({ command: 'play' }));
      } else {
        ctx.update({ status: 'paused' });
      }
      return;
    }
    if (msg.type === 'error') { ctx.update({ status: 'error', error: 'gone' }); return; }
    if (msg.type !== 'playback_update' || !msg.payload || typeof msg.payload !== 'object') return;
    const p = msg.payload;
    const patch = {};
    if (finite(p.duration) && p.duration > 0) patch.duration = Math.round(p.duration);
    if (finite(p.position)) patch.position = Math.round(p.position);
    const paused = p.isPaused === true;
    patch.status = paused ? 'paused' : (p.isBuffering === true ? 'buffering' : 'playing');
    if (patch.status === 'playing') { patch.error = ''; stopAutoplay(); }
    const duration = patch.duration || ctx.state.duration;
    // Spotify plays 30-second previews to listeners who aren't signed in.
    if (duration) patch.preview = duration >= 29000 && duration <= 31000;
    const position = patch.position ?? lastPosition;
    const reachedEnd = wasPlaying && paused && duration > 0 && (lastPosition >= duration - 2500) && (position <= 1000 || position >= duration - 1000);
    if (reachedEnd) {
      if (ctx.state.loop) {
        post({ command: 'seek', timestamp: 0 });
        post({ command: 'play' });
        patch.status = 'buffering';
      } else {
        patch.status = 'ended';
      }
    }
    wasPlaying = patch.status === 'playing' || patch.status === 'buffering';
    lastPosition = position;
    ctx.update(patch);
  });

  return {
    play() {
      wantPlay = true;
      post({ command: started ? 'resume' : 'play' });
      started = true;
    },
    pause() { wantPlay = false; stopAutoplay(); post({ command: 'pause' }); },
    next() {},
    prev() { post({ command: 'seek', timestamp: 0 }); },
    seek(ms) { post({ command: 'seek', timestamp: Math.round(ms / 1000) }); ctx.update({ position: ms }); },
    volume() {},
    loop() {},
    destroy() { stopAutoplay(); unlisten(); frame.remove(); }
  };
}

function audioEngine(ctx) {
  const audio = document.createElement('audio');
  audio.preload = 'auto';
  audio.src = ctx.link.url;
  audio.volume = ctx.volume / 100;
  audio.loop = ctx.state.loop;
  ctx.container.append(audio);
  const report = () => ctx.update({
    position: Math.round((audio.currentTime || 0) * 1000),
    duration: Number.isFinite(audio.duration) ? Math.round(audio.duration * 1000) : 0
  });
  audio.addEventListener('loadedmetadata', () => {
    if (ctx.startAt > 1000) audio.currentTime = ctx.startAt / 1000;
    report();
  });
  audio.addEventListener('playing', () => ctx.update({ status: 'playing', error: '' }));
  audio.addEventListener('waiting', () => ctx.update({ status: 'buffering' }));
  audio.addEventListener('pause', () => { if (!audio.ended) ctx.update({ status: 'paused' }); });
  audio.addEventListener('ended', () => ctx.update({ status: 'ended' }));
  audio.addEventListener('error', () => ctx.update({ status: 'error', error: 'gone' }));
  audio.addEventListener('timeupdate', report);
  // A refused first play() is retried a few times; an interrupted one
  // (AbortError, e.g. while the file is still loading) is not "blocked".
  let retryTimer = 0;
  const tryPlay = (attempt = 0) => {
    clearTimeout(retryTimer);
    const started = audio.play();
    started?.catch?.((error) => {
      if (!audio.paused) return;
      if (attempt < 3) { retryTimer = setTimeout(() => tryPlay(attempt + 1), 1500 * (attempt + 1)); return; }
      ctx.update({ status: 'paused', error: error?.name === 'NotAllowedError' ? 'autoplay' : '' }, true);
    });
  };
  if (ctx.autoplay) tryPlay();
  else ctx.update({ status: 'paused' });
  return {
    play: () => tryPlay(),
    pause() { clearTimeout(retryTimer); audio.pause(); },
    next() {},
    prev() { audio.currentTime = 0; },
    seek(ms) { audio.currentTime = ms / 1000; report(); },
    volume(v) { audio.volume = v / 100; },
    loop(on) { audio.loop = on; },
    destroy() { clearTimeout(retryTimer); audio.pause(); audio.removeAttribute('src'); audio.load?.(); audio.remove(); }
  };
}
