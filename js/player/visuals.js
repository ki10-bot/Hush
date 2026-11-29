// Visuals that move with the music.
//
// The embedded players are cross-origin iframes, so their audio cannot be
// analysed with Web Audio. Instead a small "conductor" works out where the
// beat is from the track position and a tempo (a calm default per track, or
// what you tapped in the player). On top of the beat it adds a bar accent,
// a slow phrase swell over 16 bars and a little per-bar variation. From that it
// produces two signals, `beat` (a short kick) and `energy` (the slow level),
// which drive four scenes:
//
//   aurora  – northern lights that sway and brighten with the music
//   pulse   – soft rings ripple out of the dock icon and the wallpaper breathes
//   embers  – glowing sparks drift upwards and flare on the beat
//   horizon – a calm waveform line glows just above the dock
//
// Everything is drawn on one canvas behind the desktop. Nothing runs while
// music is paused and the fade-out has ended.

import { defaultBpm } from './tempo.js';

export const VISUAL_MODES = Object.freeze(['aurora', 'pulse', 'embers', 'horizon', 'off']);

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;

function hash(n) {
  let x = Math.imul((n | 0) ^ 0x9e3779b9, 0x85ebca6b);
  x ^= x >>> 13;
  x = Math.imul(x, 0xc2b2ae35);
  x ^= x >>> 16;
  return (x >>> 0) / 4294967295;
}

function hashString(text = '') {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Smooth 1D value noise.
function noise(x, seed = 0) {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return lerp(hash(i + seed * 7919), hash(i + 1 + seed * 7919), u);
}

function hsla(h, s, l, a) {
  return `hsla(${((h % 360) + 360) % 360}, ${s}%, ${l}%, ${a})`;
}

// A calm palette per track: three neighbouring hues.
function paletteFor(key) {
  const seed = hashString(key || 'hush');
  const families = [
    [158, 186, 268], // northern lights: green, teal, violet
    [196, 228, 288], // cold blue to lilac
    [328, 286, 210], // rose, violet, blue
    [168, 140, 52],  // teal, green, warm gold
    [24, 342, 266]   // ember, rose, violet
  ];
  const base = families[seed % families.length];
  const shift = (seed >>> 8) % 18 - 9;
  return base.map((h) => h + shift);
}

export function createConductor() {
  let energy = 0;
  let lastBeatIndex = null;
  return {
    /**
     * @returns {{beat:number, energy:number, accent:number, phase:number, onBeat:boolean, bar:number, bpm:number}}
     */
    step(view, positionMs, dt, reduce) {
      const playing = !!view?.playing && view.status !== 'buffering';
      const bpm = clamp(Number(view?.tempo?.bpm) || defaultBpm(view?.key || ''), 40, 200);
      const beatMs = 60000 / bpm;
      const anchor = Number(view?.tempo?.at) || 0;
      const rel = positionMs - anchor;
      const beatIndex = Math.floor(rel / beatMs);
      const frac = (rel - beatIndex * beatMs) / beatMs;
      const bar = Math.floor(beatIndex / 4);
      const inBar = ((beatIndex % 4) + 4) % 4;
      const accent = inBar === 0 ? 1 : inBar === 2 ? 0.78 : 0.56;
      const seed = hashString(view?.key || '');
      const variation = 0.78 + hash(bar + seed) * 0.34;
      const phrase = 0.81 + 0.19 * Math.sin((rel / (beatMs * 64)) * TAU - Math.PI / 2);
      const intro = clamp(positionMs / 9000, 0.35, 1);
      const target = playing ? clamp(phrase * variation * intro, 0, 1) : 0;
      const speed = playing ? 1.6 : 0.9;
      energy = lerp(energy, target, 1 - Math.exp(-dt * speed / 1000 * 2.2));
      const kickLen = clamp(beatMs * 0.42, 110, 260);
      const kick = Math.exp(-(frac * beatMs) / kickLen * 2.4);
      const beat = (reduce ? 0.25 : 1) * kick * accent * energy;
      const onBeat = playing && lastBeatIndex !== null && beatIndex !== lastBeatIndex && beatIndex > lastBeatIndex;
      lastBeatIndex = playing ? beatIndex : null;
      return { beat, energy, accent, phase: frac, onBeat, bar, bpm, inBar };
    },
    energy: () => energy,
    reset() { energy = 0; lastBeatIndex = null; }
  };
}

function makeSprite(size = 64) {
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = size;
  const c = sprite.getContext('2d');
  const g = c.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.18, 'rgba(255,255,255,.85)');
  g.addColorStop(0.45, 'rgba(255,255,255,.22)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, size, size);
  return sprite;
}

/**
 * @param {object} options
 * @param {HTMLCanvasElement} options.canvas
 * @param {() => {x:number,y:number}|null} [options.origin] Where pulse rings start (dock icon).
 * @param {() => HTMLElement[]} [options.breathers]  Elements that breathe in "pulse" mode.
 * @param {(signal:{beat:number, energy:number}) => void} [options.onSignal]
 */
export function createMusicVisuals(options) {
  const { canvas } = options;
  const ctx = canvas.getContext('2d', { alpha: true });
  const low = document.createElement('canvas');
  const lowCtx = low.getContext('2d', { alpha: true });
  const conductor = createConductor();
  let sprite = null;
  let mode = 'aurora';
  let reduce = false;
  let view = null;
  let viewAt = 0;
  let raf = 0;
  let last = 0;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let rings = [];
  let embers = [];
  let palette = paletteFor('');
  let paletteKey = null;
  let clock = 0;
  let idleFrames = 0;
  let breathing = false;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    low.width = Math.max(1, Math.round(width / 6));
    low.height = Math.max(1, Math.round(height / 6));
    embers = [];
  }

  function positionNow(now) {
    if (!view) return 0;
    let pos = Number(view.position) || 0;
    if (view.playing && view.status === 'playing') pos += now - viewAt;
    if (view.duration) pos = Math.min(pos, view.duration);
    return pos;
  }

  function ensurePalette() {
    const key = view?.key || '';
    if (key === paletteKey) return;
    paletteKey = key;
    palette = paletteFor(key);
  }

  // Aurora: drawn small and scaled up, which blurs it for free.
  function drawAurora(sig, t) {
    const w = low.width;
    const h = low.height;
    lowCtx.clearRect(0, 0, w, h);
    lowCtx.globalCompositeOperation = 'lighter';
    const curtains = 3;
    for (let k = 0; k < curtains; k += 1) {
      const hue = palette[k];
      const baseY = h * (0.16 + k * 0.1);
      const amp = h * (0.06 + 0.05 * sig.energy) * (1 + k * 0.25);
      const speed = 0.00006 * (1 + k * 0.35) * (0.6 + sig.energy);
      const depth = h * (0.22 + 0.18 * sig.energy + 0.12 * sig.beat);
      const alpha = (0.18 + 0.36 * sig.energy + 0.32 * sig.beat) * (1 - k * 0.18);
      const grad = lowCtx.createLinearGradient(0, baseY - amp, 0, baseY + depth + amp);
      grad.addColorStop(0, hsla(hue, 80, 62, 0));
      grad.addColorStop(0.18, hsla(hue, 82, 64, alpha));
      grad.addColorStop(0.5, hsla(hue + 18, 74, 56, alpha * 0.45));
      grad.addColorStop(1, hsla(hue + 30, 70, 50, 0));
      lowCtx.fillStyle = grad;
      lowCtx.beginPath();
      const step = Math.max(2, Math.round(w / 90));
      const top = [];
      for (let x = -step; x <= w + step; x += step) {
        const nx = x / w;
        const y = baseY
          + Math.sin(nx * TAU * (1.1 + k * 0.4) + t * speed * 1000 * 0.9 + k) * amp
          + (noise(nx * 3 + t * speed * 300, k + 1) - 0.5) * amp * 1.6;
        top.push([x, y]);
      }
      lowCtx.moveTo(top[0][0], top[0][1]);
      top.forEach(([x, y]) => lowCtx.lineTo(x, y));
      for (let i = top.length - 1; i >= 0; i -= 1) {
        const [x, y] = top[i];
        const ray = 0.55 + noise(x * 0.09 + t * 0.00025, k + 9) * 0.9;
        lowCtx.lineTo(x, y + depth * ray);
      }
      lowCtx.closePath();
      lowCtx.fill();
      // Vertical rays that shimmer with the beat.
      const rayCount = Math.round(w / 3);
      for (let r = 0; r < rayCount; r += 1) {
        const idx = Math.floor((r / rayCount) * (top.length - 1));
        const [x, y] = top[idx];
        const n = noise(r * 0.37 + t * 0.0006 * (1 + sig.energy), k + 21);
        const a = Math.max(0, n - 0.55) * (0.5 + sig.beat * 1.6) * alpha;
        if (a < 0.01) continue;
        lowCtx.fillStyle = hsla(hue - 10, 90, 78, a);
        lowCtx.fillRect(x, y, 1, depth * (0.6 + n * 0.6));
      }
    }
    lowCtx.globalCompositeOperation = 'source-over';
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(low, 0, 0, width, height);
    ctx.restore();
  }

  function drawPulse(sig, now) {
    const origin = options.origin?.() || { x: width / 2, y: height - 40 };
    if (sig.onBeat) {
      rings.push({ born: now, strength: 0.35 + sig.energy * 0.65 * (sig.inBar === 0 ? 1 : 0.7), hue: palette[sig.inBar % 3] });
      if (rings.length > 14) rings.shift();
    }
    const maxR = Math.hypot(width, height) * 0.75;
    const life = 2600;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    // Soft glow at the origin.
    const glowR = 90 + sig.energy * 120 + sig.beat * 90;
    const glow = ctx.createRadialGradient(origin.x, origin.y, 0, origin.x, origin.y, glowR);
    glow.addColorStop(0, hsla(palette[0], 70, 66, 0.10 + sig.beat * 0.28));
    glow.addColorStop(1, hsla(palette[0], 70, 60, 0));
    ctx.fillStyle = glow;
    ctx.fillRect(origin.x - glowR, origin.y - glowR, glowR * 2, glowR * 2);
    rings = rings.filter((ring) => now - ring.born < life);
    for (const ring of rings) {
      const p = (now - ring.born) / life;
      const eased = 1 - Math.pow(1 - p, 3);
      const r = 26 + eased * maxR;
      const a = ring.strength * Math.pow(1 - p, 2.2) * 0.42;
      ctx.lineWidth = 1 + (1 - p) * 5 * ring.strength;
      ctx.strokeStyle = hsla(ring.hue, 70, 72, a);
      ctx.beginPath();
      ctx.arc(origin.x, origin.y, r, 0, TAU);
      ctx.stroke();
      ctx.lineWidth = 14 * (1 - p);
      ctx.strokeStyle = hsla(ring.hue, 70, 62, a * 0.18);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawEmbers(sig, dt, t) {
    const target = Math.round(clamp((width * height) / 16000, 36, 110));
    while (embers.length < target) {
      embers.push({
        x: Math.random() * width,
        y: height + Math.random() * height,
        vy: 12 + Math.random() * 30,
        sway: 10 + Math.random() * 30,
        size: 2 + Math.random() * 5,
        phase: Math.random() * TAU,
        hue: palette[Math.floor(Math.random() * 3)],
        flare: 0,
        pick: Math.random()
      });
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const lift = 0.35 + sig.energy * 1.4 + sig.beat * 1.6;
    for (const p of embers) {
      if (sig.onBeat && p.pick < 0.22 + sig.energy * 0.3) p.flare = 1;
      p.flare = Math.max(0, p.flare - dt / 520);
      p.y -= (p.vy * lift * dt) / 1000;
      const x = p.x + Math.sin(t * 0.0006 + p.phase) * p.sway;
      if (p.y < -30) {
        p.y = height + 20 + Math.random() * 60;
        p.x = Math.random() * width;
        p.hue = palette[Math.floor(Math.random() * 3)];
      }
      const fade = clamp(p.y / height, 0, 1);
      const twinkle = 0.55 + 0.45 * Math.sin(t * 0.003 + p.phase * 3);
      const a = (0.12 + 0.35 * sig.energy) * twinkle * (0.25 + fade * 0.75) + p.flare * 0.65;
      const s = p.size * (1 + p.flare * 1.8 + sig.beat * 0.4) * 4;
      ctx.globalAlpha = clamp(a, 0, 1);
      ctx.drawImage(tinted(p.hue), x - s / 2, p.y - s / 2, s, s);
    }
    ctx.restore();
  }

  const tintCache = new Map();
  function tinted(hue) {
    const key = Math.round(hue);
    if (tintCache.has(key)) return tintCache.get(key);
    sprite ||= makeSprite();
    const c = document.createElement('canvas');
    c.width = c.height = sprite.width;
    const cc = c.getContext('2d');
    cc.drawImage(sprite, 0, 0);
    cc.globalCompositeOperation = 'source-in';
    const g = cc.createRadialGradient(c.width / 2, c.height / 2, 0, c.width / 2, c.height / 2, c.width / 2);
    g.addColorStop(0, hsla(key, 60, 92, 1));
    g.addColorStop(0.35, hsla(key, 85, 66, 1));
    g.addColorStop(1, hsla(key, 85, 55, 1));
    cc.fillStyle = g;
    cc.fillRect(0, 0, c.width, c.height);
    if (tintCache.size > 24) tintCache.clear();
    tintCache.set(key, c);
    return c;
  }

  function drawHorizon(sig, t) {
    const origin = options.origin?.();
    const baseY = origin ? clamp(origin.y - 64, height * 0.55, height - 40) : height - 120;
    const layers = 3;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let k = 0; k < layers; k += 1) {
      const amp = (6 + sig.energy * 26 + sig.beat * 34) * (1 - k * 0.22);
      const freq = 2.2 + k * 1.3;
      const speed = 0.0004 * (1 + k * 0.5) * (0.5 + sig.energy);
      ctx.beginPath();
      const step = 6;
      for (let x = 0; x <= width + step; x += step) {
        const nx = x / width;
        // Taper towards the edges so the line fades out softly.
        const env = Math.pow(Math.sin(Math.PI * nx), 1.6);
        const y = baseY
          + Math.sin(nx * TAU * freq + t * speed * (k % 2 ? -1 : 1) + k) * amp * env
          + (noise(nx * 8 + t * 0.0008, k + 31) - 0.5) * amp * 0.9 * env;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      const grad = ctx.createLinearGradient(0, 0, width, 0);
      const a = 0.16 + sig.energy * 0.34 + sig.beat * 0.3;
      grad.addColorStop(0, hsla(palette[k], 80, 70, 0));
      grad.addColorStop(0.5, hsla(palette[k], 80, 72, a * (1 - k * 0.25)));
      grad.addColorStop(1, hsla(palette[(k + 1) % 3], 80, 70, 0));
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.4 + (k === 0 ? sig.beat * 2.2 : 0);
      ctx.shadowColor = hsla(palette[k], 90, 65, 0.8);
      ctx.shadowBlur = 12 + sig.beat * 18;
      ctx.stroke();
    }
    // Reflection glow under the line.
    ctx.shadowBlur = 0;
    const glow = ctx.createLinearGradient(0, baseY, 0, height);
    glow.addColorStop(0, hsla(palette[0], 70, 60, 0.05 + sig.energy * 0.08 + sig.beat * 0.08));
    glow.addColorStop(1, hsla(palette[0], 70, 60, 0));
    ctx.fillStyle = glow;
    ctx.fillRect(0, baseY, width, height - baseY);
    ctx.restore();
  }

  function setBreath(scale) {
    const nodes = options.breathers?.() || [];
    const value = scale ? String(1 + scale) : '';
    nodes.forEach((node) => { if (node) node.style.scale = value; });
    breathing = !!scale;
  }

  function frame(now) {
    raf = 0;
    const dt = clamp(last ? now - last : 16, 0, 100);
    last = now;
    clock += dt;
    ensurePalette();
    const sig = conductor.step(view, positionNow(now), dt, reduce);
    options.onSignal?.(sig);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    if (mode === 'aurora') drawAurora(sig, clock);
    else if (mode === 'pulse') drawPulse(sig, now);
    else if (mode === 'embers') drawEmbers(sig, dt, clock);
    else if (mode === 'horizon') drawHorizon(sig, clock);

    if (mode === 'pulse' && !reduce) setBreath(sig.beat * 0.012 + sig.energy * 0.004);
    else if (breathing) setBreath(0);

    canvas.style.opacity = String(clamp(sig.energy * 1.6, 0, 1));
    const active = view?.playing;
    idleFrames = !active && sig.energy < 0.01 ? idleFrames + 1 : 0;
    if (idleFrames > 10 || mode === 'off' || document.hidden) {
      stop();
      return;
    }
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (raf || mode === 'off' || document.hidden) return;
    if (!view?.playing && conductor.energy() < 0.01) return;
    if (!width) resize();
    last = 0;
    idleFrames = 0;
    canvas.hidden = false;
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    canvas.style.opacity = '0';
    if (breathing) setBreath(0);
    if (!view?.playing) {
      conductor.reset();
      options.onSignal?.({ beat: 0, energy: 0 });
    }
    rings = [];
  }

  const onResize = () => { resize(); };
  const onVisibility = () => { if (document.hidden) stop(); else start(); };
  window.addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', onVisibility);
  resize();

  return {
    update(nextView) {
      view = nextView;
      viewAt = performance.now();
      if (view?.playing) start();
    },
    setMode(next) {
      mode = VISUAL_MODES.includes(next) ? next : 'aurora';
      embers = [];
      rings = [];
      if (mode === 'off') stop(); else start();
    },
    setReducedMotion(value) { reduce = !!value; },
    mode: () => mode,
    destroy() {
      stop();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
    }
  };
}
