// Listens to the music that is actually playing.
//
// Runs in the page world of the YouTube / SoundCloud embed that Hush plays in
// its hidden offscreen document (never on normal websites: it only becomes
// active after audio-bridge.js confirmed the frame belongs to Hush). It routes
// the player's <video>/<audio> through Web Audio – the sound itself is passed
// through unchanged – and measures what comes out: loudness, energy per
// frequency band, onsets (kick / snare / hi-hat) and a 32-band spectrum.
// The numbers go to Hush ~45 times a second. Nothing here is invented: when
// the music is quiet the numbers are small, when it's silent they are zero.
//
// Safety: an element is only connected when Web Audio can read it (MSE blob,
// same origin or CORS) and isn't DRM-protected, and only while the audio
// context runs. Otherwise the music could go silent, so it is left alone.
(() => {
  if (window.top === window) return;
  const ancestors = Array.from(location.ancestorOrigins || []);
  if (!ancestors.length || !ancestors[ancestors.length - 1].startsWith('chrome-extension://')) return;
  if (window.__hushAudioTap) return;
  window.__hushAudioTap = true;

  const OUT = 'hush-audio:frame';
  const ENABLE = 'hush-audio:enable';
  const HELLO = 'hush-audio:hello';
  const SPEC_BINS = 32;
  // Band edges in Hz: sub, bass, low-mid, mid, high-mid, presence, air.
  const BAND_EDGES = [20, 60, 150, 400, 1000, 2500, 6000, 16000];
  // dB window per band that maps to 0…1. Fixed, not adaptive: quiet music
  // must give small values. Higher bands are naturally quieter.
  const BAND_RANGE = [[-78, -28], [-74, -24], [-80, -32], [-86, -38], [-92, -44], [-98, -50], [-104, -56]];

  let enabled = false;
  let ctx = null;
  let analyser = null;
  let timer = 0;
  let clock = null;
  let running = false;
  let silentTicks = 0;
  const seen = new Set();
  const attached = new WeakSet();
  let freq = null;
  let time = null;
  let prevLog = null;
  let fluxAvg = [0.02, 0.02, 0.02];
  let pending = { kick: 0, snare: 0, hat: 0 };

  // If the player wires its own Web Audio graph to the element (e.g. volume
  // normalisation), an element can only have one source – so listen to that
  // source in the player's own context instead of creating a second one.
  const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
  const origCreateSource = AudioCtxClass?.prototype.createMediaElementSource;
  if (origCreateSource) {
    AudioCtxClass.prototype.createMediaElementSource = function createMediaElementSource(el) {
      const node = origCreateSource.call(this, el);
      if (this !== ctx) {
        try {
          attached.add(el);
          seen.add(el);
          if (!ctx) setupAnalysis(this);
          if (this === ctx) {
            node.connect(analyser);
            if (enabled && !el.paused) start();
          }
        } catch {}
      }
      return node;
    };
  }

  const origPlay = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function play(...args) {
    try { track(this); } catch {}
    return origPlay.apply(this, args);
  };
  document.addEventListener('playing', (event) => track(event.target), true);
  document.addEventListener(ENABLE, () => {
    enabled = true;
    seen.forEach((el) => attach(el));
  });
  document.dispatchEvent(new CustomEvent(HELLO));

  function track(el) {
    if (!(el instanceof HTMLMediaElement) || seen.has(el)) {
      if (el instanceof HTMLMediaElement && enabled) attach(el);
      return;
    }
    seen.add(el);
    el.addEventListener('playing', () => attach(el));
    el.addEventListener('pause', () => send(zeroFrame()));
    if (enabled) attach(el);
  }

  function readable(el) {
    if (el.mediaKeys) return false; // DRM: Web Audio would only get silence
    const src = el.currentSrc || el.src || '';
    if (!src) return false;
    if (src.startsWith('blob:')) return true; // Media Source: same origin by definition
    try {
      if (new URL(src, location.href).origin === location.origin) return true;
    } catch { return false; }
    return el.crossOrigin === 'anonymous' || el.crossOrigin === 'use-credentials';
  }

  function ensureContext() {
    if (ctx) return ctx;
    if (!AudioCtxClass) return null;
    setupAnalysis(new AudioCtxClass({ latencyHint: 'interactive' }));
    return ctx;
  }

  function setupAnalysis(audioContext) {
    ctx = audioContext;
    analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0; // smoothing happens in Hush, without lag
    analyser.minDecibels = -110;
    analyser.maxDecibels = -10;
    freq = new Float32Array(analyser.frequencyBinCount);
    time = new Float32Array(analyser.fftSize);
    ctx.addEventListener('statechange', () => {
      // A suspended context would mute the connected player: wake it up.
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    });
  }

  async function attach(el) {
    if (!enabled) return;
    if (attached.has(el)) { if (!el.paused && ctx) start(); return; } // resumed after a pause
    if (!readable(el)) return;
    const audio = ensureContext();
    if (!audio) return;
    if (audio.state !== 'running') {
      try { await audio.resume(); } catch {}
    }
    if (audio.state !== 'running' || attached.has(el)) return;
    attached.add(el);
    try {
      const source = audio.createMediaElementSource(el);
      source.connect(audio.destination);
      source.connect(analyser);
    } catch {
      return;
    }
    start();
  }

  // A plain timer clocks the analysis (pages that play sound aren't
  // throttled by Chrome). Only if it turns out to be throttled anyway does
  // the audio thread take over as the clock (the old ScriptProcessorNode,
  // which writes nothing and so adds no sound).
  let lastTick = 0;
  let slowTicks = 0;
  function tickByTimer() {
    const now = performance.now();
    if (lastTick && now - lastTick > 150) slowTicks += 1;
    else slowTicks = 0;
    lastTick = now;
    if (slowTicks >= 3 && !clock) useAudioClock();
    analyse();
  }

  function useAudioClock() {
    if (!ctx?.createScriptProcessor) return;
    clearInterval(timer);
    timer = 0;
    clock = ctx.createScriptProcessor(1024, 1, 1);
    clock.onaudioprocess = () => { if (running) analyse(); };
    analyser.connect(clock);
    clock.connect(ctx.destination);
  }

  function start() {
    if (running) return;
    running = true;
    silentTicks = 0;
    lastTick = 0;
    slowTicks = 0;
    if (!clock) timer = setInterval(tickByTimer, 24);
  }

  function stop() {
    running = false;
    clearInterval(timer);
    timer = 0;
    prevLog = null;
  }

  function anyPlaying() {
    for (const el of seen) if (attached.has(el) && !el.paused && !el.ended) return true;
    return false;
  }

  function binOf(hz) {
    return Math.max(1, Math.min(freq.length - 1, Math.round(hz / (ctx.sampleRate / analyser.fftSize))));
  }

  // dB → 0…1 following perceived loudness (Stevens: loudness ~ amplitude^0.6,
  // i.e. it halves every ~10 dB). Music that sounds a quarter as loud gives
  // about a quarter of the movement; below `lo` it is exactly zero.
  function norm(db, [lo, hi]) {
    if (!(db > lo)) return 0;
    const value = Math.pow(10, (Math.min(db, hi) - hi) / 33);
    const floor = Math.pow(10, (lo - hi) / 33);
    return Math.min(1, Math.max(0, (value - floor) / (1 - floor)));
  }

  function analyse() {
    if (!anyPlaying()) {
      send(zeroFrame());
      stop();
      return;
    }
    analyser.getFloatFrequencyData(freq);
    analyser.getFloatTimeDomainData(time);

    // Loudness of what is heard (after the player's own volume).
    let sum = 0;
    for (let i = 0; i < time.length; i += 1) sum += time[i] * time[i];
    const rms = Math.sqrt(sum / time.length);
    const rmsDb = rms > 0 ? 20 * Math.log10(rms) : -120;
    const level = norm(rmsDb, [-60, -10]); // typical music (-14…-18 dBFS) ≈ 0.6–0.75

    // Energy per band.
    const bands = [];
    for (let b = 0; b < BAND_EDGES.length - 1; b += 1) {
      const from = binOf(BAND_EDGES[b]);
      const to = Math.max(from + 1, binOf(BAND_EDGES[b + 1]));
      let power = 0;
      for (let i = from; i < to; i += 1) power += Math.pow(10, freq[i] / 10);
      bands.push(norm(10 * Math.log10(power / (to - from) + 1e-12), BAND_RANGE[b]));
    }

    // Onsets: rise of the log spectrum (spectral flux) in three regions,
    // compared with its recent average. Scaled by how loud that region is,
    // so quiet passages give soft hits and silence gives none.
    const log = new Float32Array(freq.length);
    for (let i = 0; i < freq.length; i += 1) log[i] = Math.max(0, freq[i] + 100) / 60;
    if (prevLog) {
      const regions = [[binOf(35), binOf(160)], [binOf(180), binOf(2500)], [binOf(5000), binOf(14000)]];
      const loudness = [Math.max(bands[0], bands[1]), Math.max(bands[3], bands[4]), Math.max(bands[5], bands[6])];
      regions.forEach(([from, to], r) => {
        let flux = 0;
        for (let i = from; i < to; i += 1) flux += Math.max(0, log[i] - prevLog[i]);
        flux /= Math.max(1, to - from);
        const avg = fluxAvg[r];
        fluxAvg[r] = avg * 0.97 + flux * 0.03;
        const hit = Math.min(1, Math.max(0, (flux - avg * 1.6) / (avg * 2.5 + 0.004))) * Math.min(1, loudness[r] * 1.4);
        const key = r === 0 ? 'kick' : r === 1 ? 'snare' : 'hat';
        pending[key] = Math.max(pending[key], hit);
      });
    }
    prevLog = log;

    // 32 log-spaced bands from 40 Hz to 16 kHz for the spectrum scene.
    const spec = [];
    const lo = Math.log(40);
    const hi = Math.log(16000);
    for (let s = 0; s < SPEC_BINS; s += 1) {
      const from = binOf(Math.exp(lo + (hi - lo) * (s / SPEC_BINS)));
      const to = Math.max(from + 1, binOf(Math.exp(lo + (hi - lo) * ((s + 1) / SPEC_BINS))));
      let peak = -140;
      for (let i = from; i < to; i += 1) peak = Math.max(peak, freq[i]);
      // Tilt: about +4 dB per octave so cymbals count like bass does.
      const tilt = 4 * Math.log2(Math.exp(lo + (hi - lo) * (s / SPEC_BINS)) / 40);
      spec.push(Math.round(norm(peak + tilt, [-82, -26]) * 255));
    }

    const frame = {
      v: 1,
      at: Date.now(),
      level: round(level),
      bands: bands.map(round),
      kick: round(pending.kick),
      snare: round(pending.snare),
      hat: round(pending.hat),
      spec
    };
    pending = { kick: 0, snare: 0, hat: 0 };
    silentTicks = level < 0.002 ? silentTicks + 1 : 0;
    // Keep reporting silence for a moment, then only now and then.
    if (silentTicks > 24 && silentTicks % 12) return;
    send(frame);
  }

  function zeroFrame() {
    return { v: 1, at: Date.now(), level: 0, bands: [0, 0, 0, 0, 0, 0, 0], kick: 0, snare: 0, hat: 0, spec: new Array(SPEC_BINS).fill(0) };
  }

  function round(value) {
    return Math.round(value * 1000) / 1000;
  }

  function send(frame) {
    document.dispatchEvent(new CustomEvent(OUT, { detail: JSON.stringify(frame) }));
  }
})();
