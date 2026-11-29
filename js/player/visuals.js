// Visuals that move with the music.
//
// The embedded players are cross-origin, and Chrome gives no extension access
// to their sound. What Hush knows exactly is the song's position, and – when
// the recording is in AcousticBrainz (see beats.js) – the time of every
// single beat of that recording. Otherwise the tempo comes from Deezer or
// from tapping. From that the conductor builds a drum pattern:
//
//   kick   on every beat                          → big, low movement
//   snare  on every second beat                   → mid movement
//   hat    on the off-beats (16ths in busy songs) → small, fast shimmer
//
// With the real beat list the picture also goes quiet where the song has no
// beat (intros, breaks, outros) and follows tempo changes.
//
// Every movement starts on a beat with an instant attack and a short decay,
// so the picture snaps to the music. When nothing is known, the scenes only
// breathe slowly – better calm than off-beat.
//
// Colours come from the cover (see palette.js) and blend over when the song
// changes.

// How strongly the visuals answer the music. SENSITIVITY scales the
// continuous movement (kick, snare, hat); REACTION scales the one-off
// reactions fired on each beat (ripples, plucked strings, echo rings).
export const SENSITIVITY = 1.9;
export const REACTION = 1.4;

export const VISUAL_MODES = Object.freeze(['horizon', 'strings', 'spectrum', 'ring', 'edge', 'off']);

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;
const easeOut = (u) => 1 - Math.pow(1 - clamp(u, 0, 1), 3);

function hashString(text = '') {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Fallback colours when a song has no cover.
function fallbackPalette(key) {
  const families = [[188, 214, 262], [158, 186, 228], [326, 284, 214], [34, 12, 330], [204, 168, 120]];
  const base = families[hashString(key || 'hush') % families.length];
  return base.map((h) => ({ h, s: 0.7, l: 0.66 }));
}

function mixHue(a, b, k) {
  let d = ((b - a) % 360 + 540) % 360 - 180;
  return (a + d * k + 360) % 360;
}

// Index of the last beat at or before `t` (-1 if none).
export function beatIndexAt(beats, t) {
  let lo = 0;
  let hi = beats.length - 1;
  if (!beats.length || t < beats[0]) return -1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (beats[mid] <= t) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

function sameTempo(a, b) {
  if (!a || !b) return false;
  return [1, 2, 0.5].some((k) => Math.abs(a / (b * k) - 1) < 0.04);
}

/**
 * Where we are in the music: the current beat interval [t0, t1], or null.
 * Sources, best first: tapped tempo that disagrees with the beat list, the
 * real beat list (shifted by a single alignment tap), the bpm.
 */
export function beatWindow(view, position) {
  const tempo = view?.tempo || null;
  const grid = view?.grid || null;
  const tapped = tempo?.source === 'tap' && tempo.bpm > 0;
  if (grid?.beats?.length && !(tapped && !sameTempo(tempo.bpm, grid.bpm))) {
    const beats = grid.beats;
    let shift = 0;
    if (tapped && Number.isFinite(tempo.at)) {
      const i = beatIndexAt(beats, tempo.at);
      const before = beats[Math.max(0, i)];
      const after = beats[Math.min(beats.length - 1, i + 1)];
      const nearest = Math.abs(tempo.at - before) <= Math.abs(after - tempo.at) ? before : after;
      shift = tempo.at - nearest;
    }
    const t = position - shift;
    const i = beatIndexAt(beats, t);
    if (i < 0 || i >= beats.length - 1) return { known: true, silent: true, grid: true };
    const t0 = beats[i] + shift;
    const t1 = beats[i + 1] + shift;
    // A gap much longer than its neighbours is a break, not a slow beat.
    const prev = i > 0 ? beats[i] - beats[i - 1] : beats[i + 1] - beats[i];
    if (t1 - t0 > prev * 2.2) return { known: true, silent: true, grid: true };
    return { known: true, silent: false, grid: true, index: i, t0, t1 };
  }
  const bpm = Number(tempo?.bpm) || 0;
  if (!bpm) return { known: false, silent: false, grid: false };
  const beatMs = 60000 / clamp(bpm, 40, 220);
  const at = Number(tempo.at) || 0;
  const index = Math.floor((position - at) / beatMs);
  const t0 = at + index * beatMs;
  return { known: true, silent: false, grid: false, index, t0, t1: t0 + beatMs, guess: tempo.source !== 'tap' };
}

export function createConductor() {
  let level = 0;
  let presence = 0;
  let lastBeat = null;
  return {
    step(view, position, dt, reduce) {
      const playing = !!view?.playing && view.status !== 'buffering';
      const win = beatWindow(view, position);
      const known = win.known;
      const beating = known && !win.silent;
      // Fast attack when music starts, gentle release when it stops.
      level = lerp(level, playing ? 1 : 0, 1 - Math.exp(-dt / (playing ? 90 : 600)));
      // Beat presence fades in and out with intros and breaks.
      presence = lerp(presence, playing && beating ? 1 : 0, 1 - Math.exp(-dt / (beating ? 60 : 700)));
      const beatMs = beating ? Math.max(180, win.t1 - win.t0) : 500;
      const frac = beating ? clamp((position - win.t0) / beatMs, 0, 0.9999) : 0;
      const beatIndex = beating ? win.index : 0;
      const inBar = ((beatIndex % 4) + 4) % 4;
      const intensity = clamp(Number(view?.grid?.intensity) || 0.9, 0.5, 1.25);
      const gain = SENSITIVITY * (reduce ? 0.35 : 1) * level * presence * intensity * (win.guess ? 0.85 : 1);
      const since = frac * beatMs;
      // Instant attack, decay in ~a fifth of a beat: the picture snaps.
      const tau = clamp(beatMs * 0.18, 55, 130);
      const accent = inBar % 2 === 0 ? 1 : 0.82;
      const kick = Math.exp(-since / tau) * accent * gain;
      const snare = (inBar % 2 === 1 ? Math.exp(-since / (tau * 0.85)) : 0) * gain;
      const busy = !!view?.grid?.busy;
      const hatStep = busy ? 0.25 : 0.5;
      const hatFrac = (frac % hatStep) / hatStep;
      const hatOn = frac >= hatStep - 1e-6;
      const hat = hatOn ? Math.exp(-(hatFrac * beatMs * hatStep) / clamp(beatMs * 0.07, 22, 50)) * 0.8 * gain : 0;
      const onBeat = playing && beating && beatIndex !== lastBeat && since < 120;
      if (!playing) lastBeat = null;
      else if (beating) lastBeat = beatIndex;
      return {
        known, beating, bpm: 60000 / beatMs, beatMs, beatPos: beatIndex + frac, beatIndex, frac, inBar,
        kick, snare, hat, level, presence, onBeat, accent, guess: !!win.guess
      };
    },
    level: () => level,
    reset() { level = 0; presence = 0; lastBeat = null; }
  };
}

/**
 * @param {object} options
 * @param {HTMLCanvasElement} options.canvas
 * @param {() => {x:number,y:number}|null} [options.origin] Dock player icon centre.
 * @param {(signal:{beat:number, energy:number}) => void} [options.onSignal]
 */
export function createMusicVisuals(options) {
  const { canvas } = options;
  const ctx = canvas?.getContext?.('2d', { alpha: true }) || null;
  if (!ctx) {
    // No canvas support: keep the API so the player works without effects.
    return { update() {}, setMode() {}, setReducedMotion() {}, get mode() { return 'off'; }, destroy() {} };
  }
  const conductor = createConductor();
  let mode = 'horizon';
  let reduce = false;
  let view = null;
  let reported = 0;
  let reportedAt = 0;
  let clock = 0;
  let clockReady = false;
  let raf = 0;
  let last = 0;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let idleFrames = 0;
  let paletteKey = null;
  let colors = fallbackPalette('');
  let fromColors = colors;
  let toColors = colors;
  let colorMix = 1;
  // Scene state
  let ripples = [];
  let plucks = [];
  let echoes = [];
  let bars = [];
  let peaks = [];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    bars = [];
    peaks = [];
  }

  // --- colours -------------------------------------------------------------

  let waitStart = 0;
  let waitKey = '';
  function syncPalette(now) {
    const palette = Array.isArray(view?.palette) && view.palette.length >= 3 ? view.palette : null;
    let key;
    if (palette) {
      key = JSON.stringify(palette);
    } else {
      // The cover's colours may still be on their way: keep the current
      // colours for a moment instead of flashing the fallback.
      const trackKey = view?.trackKey || view?.key || '';
      if (trackKey !== waitKey) { waitKey = trackKey; waitStart = now; }
      if (paletteKey && view?.thumbnail && now - waitStart < 4000) return;
      key = `fallback:${view?.key || ''}`;
    }
    if (key === paletteKey) return;
    paletteKey = key;
    fromColors = currentColors();
    toColors = palette ? palette.slice(0, 3) : fallbackPalette(view?.key || '');
    colorMix = 0;
  }

  function currentColors() {
    return fromColors.map((from, i) => {
      const to = toColors[i];
      return { h: mixHue(from.h, to.h, colorMix), s: lerp(from.s, to.s, colorMix), l: lerp(from.l, to.l, colorMix) };
    });
  }

  function color(i, alpha, lightShift = 0) {
    const c = colors[((i % 3) + 3) % 3];
    return `hsla(${c.h.toFixed(1)}, ${Math.round(c.s * 100)}%, ${Math.round(clamp(c.l + lightShift, 0, 1) * 100)}%, ${clamp(alpha, 0, 1).toFixed(3)})`;
  }

  // --- clock ---------------------------------------------------------------

  function stepClock(dt, now) {
    if (!view) return 0;
    const running = view.playing && view.status === 'playing';
    const target = reported + (running ? now - reportedAt : 0);
    if (!clockReady || !running) {
      clock = target;
      clockReady = true;
      return clock;
    }
    clock += dt;
    const error = target - clock;
    // Snap on real jumps, otherwise pull in quickly: a lagging clock is
    // exactly what makes visuals feel late.
    if (Math.abs(error) > 200) clock = target;
    else clock += error * Math.min(1, dt / 220);
    return clock;
  }

  // --- scenes --------------------------------------------------------------

  // A phase that moves in a quick eased step on each beat and then rests, so
  // the shapes visibly move *on* the beat.
  function beatPhase(sig) {
    if (!sig.beating) return clockPhase();
    return sig.beatIndex + easeOut(sig.frac / 0.3);
  }
  function clockPhase() { return clock / 1700; }

  function breathe() {
    return 0.5 + 0.5 * Math.sin(clock / 1900 * TAU);
  }

  function drawGlowLine(points, colorIndex, alpha, lineWidth, gradientFade = true) {
    if (points.length < 2) return;
    const stroke = (a, w) => {
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
      if (gradientFade) {
        const g = ctx.createLinearGradient(points[0][0], 0, points[points.length - 1][0], 0);
        g.addColorStop(0, color(colorIndex, 0));
        g.addColorStop(0.18, color(colorIndex, a * 0.8));
        g.addColorStop(0.5, color(colorIndex + 1, a, 0.06));
        g.addColorStop(0.82, color(colorIndex + 2, a * 0.8));
        g.addColorStop(1, color(colorIndex + 2, 0));
        ctx.strokeStyle = g;
      } else {
        ctx.strokeStyle = color(colorIndex, a);
      }
      ctx.lineWidth = w;
      ctx.stroke();
    };
    stroke(alpha * 0.16, lineWidth * 7);
    stroke(alpha * 0.32, lineWidth * 2.8);
    stroke(Math.min(1, alpha * 1.1), lineWidth);
  }

  function horizonBase() {
    const origin = options.origin?.();
    return origin ? clamp(origin.y - 74, height * 0.5, height - 48) : height - 124;
  }

  function drawHorizon(sig, now) {
    const baseY = horizonBase();
    const origin = options.origin?.();
    const cx = origin?.x ?? width / 2;
    if (sig.onBeat) {
      ripples.push({ born: now, strength: REACTION * sig.accent * clamp(sig.presence, 0, 1), x: cx });
      if (ripples.length > 8) ripples.shift();
    }
    const life = 900;
    ripples = ripples.filter((r) => now - r.born < life);
    const P = beatPhase(sig);
    const calm = sig.beating ? 0 : breathe();
    // Little movement of its own: between beats the line rests, so every
    // beat stands out clearly.
    const a0 = 2 + sig.level * (sig.beating ? 2.5 : 6) + calm * 6;
    const kickAmp = sig.kick * 64;
    const snareAmp = sig.snare * 30;
    const hatAmp = sig.hat * 6;
    const speed = width * 1.25; // ripple travel, px per second
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let k = 0; k < 3; k += 1) {
      const scale = [1, 0.66, 0.42][k];
      const dir = k % 2 ? -1 : 1;
      const points = [];
      for (let x = 0; x <= width + 4; x += 4) {
        const nx = x / width;
        const env = Math.pow(Math.sin(Math.PI * clamp(nx, 0, 1)), 1.4);
        // Wide hump for the kick, tighter waves for snare and hat.
        const centre = Math.exp(-Math.pow((x - cx) / (width * 0.32), 2));
        let y = Math.sin(nx * TAU * 1.5 + P * 0.55 * dir + k * 1.7) * (a0 + kickAmp * (0.35 + centre * 0.65))
          + Math.sin(nx * TAU * 3.2 - P * 0.9 * dir + k) * (a0 * 0.4 + snareAmp)
          + Math.sin(nx * TAU * 9 + P * 2.1 + k * 2) * hatAmp;
        for (const r of ripples) {
          const age = now - r.born;
          const front = (age / 1000) * speed;
          const d = Math.abs(x - r.x) - front;
          y -= r.strength * 42 * Math.exp(-(d * d) / 5200) * Math.exp(-age / 380) * (k === 0 ? 1 : 0.55);
        }
        points.push([x, baseY + y * env * scale]);
      }
      const alpha = (0.3 + sig.level * 0.2 + sig.kick * 0.75 + sig.snare * 0.25 + calm * 0.08) * (1 - k * 0.24);
      drawGlowLine(points, k, alpha, 1.2 + (k === 0 ? sig.kick * 2.4 : 0));
    }
    const glow = ctx.createLinearGradient(0, baseY - 20, 0, height);
    glow.addColorStop(0, color(0, 0));
    glow.addColorStop(0.12, color(0, 0.05 + sig.level * 0.05 + sig.kick * 0.14));
    glow.addColorStop(1, color(1, 0));
    ctx.fillStyle = glow;
    ctx.fillRect(0, baseY - 20, width, height - baseY + 20);
    ctx.restore();
  }

  // Strings: thin lines that get plucked by the drums and ring out.
  function drawStrings(sig, now) {
    const count = 6;
    const top = height * 0.5;
    const gap = (height * 0.36) / (count - 1);
    if (sig.onBeat) {
      const strong = sig.inBar === 0 || sig.inBar === 2;
      plucks.push({ s: count - 1, born: now, amp: REACTION * 34 * sig.accent, n: 1, f: 5.2 });
      if (strong) plucks.push({ s: count - 2, born: now, amp: REACTION * 20, n: 2, f: 6.4 });
      if (!strong) plucks.push({ s: 2, born: now, amp: REACTION * 22, n: 3, f: 8.2 });
    }
    // Hats: a tiny flick on the top string on every off-beat.
    if (sig.beating && sig.frac > 0.5 && sig.frac < 0.5 + 0.06 && !plucks.some((p) => p.hat && now - p.born < 120)) {
      plucks.push({ s: 0, born: now, amp: REACTION * 6, n: 4, f: 11, hat: true });
    }
    plucks = plucks.filter((p) => now - p.born < 1500).slice(-24);
    const calm = sig.beating ? 0 : breathe();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    for (let s = 0; s < count; s += 1) {
      const y0 = top + s * gap;
      const mine = plucks.filter((p) => p.s === s);
      let energy = 0;
      const points = [];
      for (let x = 0; x <= width + 6; x += 6) {
        const nx = x / width;
        let y = Math.sin(nx * Math.PI) * Math.sin(clock / 1400 + s) * (2 + calm * 5) * sig.level;
        for (const p of mine) {
          const age = (now - p.born) / 1000;
          const damp = Math.exp(-age / (p.hat ? 0.18 : 0.55));
          y += p.amp * sig.level * damp * Math.sin(Math.PI * p.n * nx) * Math.cos(TAU * p.f * age);
          if (x === 0) energy += damp * (p.amp / 30);
        }
        points.push([x, y0 + y]);
      }
      const alpha = 0.16 + sig.level * 0.14 + Math.min(0.8, energy * 0.5);
      drawGlowLine(points, s, alpha, 1 + Math.min(1.2, energy));
    }
    ctx.restore();
  }

  // Spectrum: mirrored bars that rise from the bottom edge behind the dock.
  function drawSpectrum(sig, dt) {
    const half = clamp(Math.round(width / 44), 16, 36);
    if (bars.length !== half) { bars = new Array(half).fill(0); peaks = new Array(half).fill(0); }
    const maxH = height * 0.24;
    const calm = sig.beating ? 0 : breathe();
    const P = sig.beating ? sig.beatPos : clock / 900;
    for (let b = 0; b < half; b += 1) {
      const f = b / (half - 1);
      const shape = 0.16 + 0.2 * (1 - f) + 0.05 * Math.sin(b * 1.7);
      let target = sig.level * (shape * (0.86 + 0.14 * Math.sin(P * Math.PI + b * 0.9)) + calm * 0.12)
        + sig.kick * Math.pow(1 - f, 1.8) * 0.95
        + sig.snare * Math.exp(-Math.pow((f - 0.42) / 0.2, 2)) * 0.7
        + sig.hat * Math.pow(f, 1.4) * 0.5;
      target = clamp(target, 0, 1);
      bars[b] = target > bars[b] ? target : Math.max(target, bars[b] - dt / 380);
      peaks[b] = bars[b] > peaks[b] ? bars[b] : Math.max(bars[b], peaks[b] - dt / 1400);
    }
    const slot = width / (half * 2);
    const barW = Math.max(3, slot * 0.46);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let side = -1; side <= 1; side += 2) {
      for (let b = 0; b < half; b += 1) {
        const x = width / 2 + side * (b + 0.5) * slot - barW / 2;
        const h = Math.max(2, bars[b] * maxH);
        const grad = ctx.createLinearGradient(0, height, 0, height - h);
        grad.addColorStop(0, color(b / half > 0.5 ? 2 : 0, 0.0));
        grad.addColorStop(0.25, color(0, 0.28 + bars[b] * 0.35));
        grad.addColorStop(1, color(1, 0.5 + bars[b] * 0.4, 0.08));
        ctx.fillStyle = grad;
        roundRect(x, height - h, barW, h + barW, barW / 2);
        ctx.fill();
        const py = height - peaks[b] * maxH - 6;
        ctx.fillStyle = color(2, 0.25 + peaks[b] * 0.5, 0.12);
        roundRect(x, py, barW, 2.5, 1.25);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) { ctx.roundRect(x, y, w, h, r); return; }
    ctx.rect(x, y, w, h);
  }

  // Ring: a circular waveform in the middle that turns a notch on every beat.
  function drawRing(sig, now) {
    const cx = width / 2;
    const cy = height * 0.5;
    const base = Math.min(width, height) * 0.17;
    if (sig.onBeat) {
      echoes.push({ born: now, strength: REACTION * sig.accent });
      if (echoes.length > 6) echoes.shift();
    }
    echoes = echoes.filter((e) => now - e.born < 1100);
    const calm = sig.beating ? 0 : breathe();
    const R = base * (1 + sig.kick * 0.07 + calm * 0.02);
    const rot = sig.beating ? (sig.beatIndex + easeOut(sig.frac / 0.3)) * (TAU / 32) : clock / 9000;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineJoin = 'round';
    for (const e of echoes) {
      const p = (now - e.born) / 1100;
      ctx.beginPath();
      ctx.arc(cx, cy, R * (1 + easeOut(p) * 0.7), 0, TAU);
      ctx.strokeStyle = color(1, e.strength * Math.pow(1 - p, 2) * 0.4);
      ctx.lineWidth = 1 + (1 - p) * 3;
      ctx.stroke();
    }
    for (let k = 0; k < 2; k += 1) {
      const points = [];
      const steps = 180;
      for (let i = 0; i <= steps; i += 1) {
        const th = (i / steps) * TAU;
        const r = R * (1 - k * 0.06)
          + Math.sin(th * 3 + rot * 3 + k) * (2 + sig.level * 4 + sig.kick * 22 + calm * 4)
          + Math.sin(th * 5 - rot * 5) * (sig.snare * 14)
          + Math.sin(th * 11 + rot * 7) * (sig.hat * 4);
        points.push([cx + Math.cos(th) * r, cy + Math.sin(th) * r]);
      }
      const alpha = (0.42 + sig.level * 0.2 + sig.kick * 0.45) * (k ? 0.5 : 1);
      ctx.beginPath();
      points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      [[alpha * 0.14, 9], [alpha * 0.3, 3.5], [alpha, 1.3 + sig.kick * 1.4]].forEach(([a, w]) => {
        ctx.strokeStyle = color(k, a, 0.04);
        ctx.lineWidth = w;
        ctx.stroke();
      });
    }
    const inner = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
    inner.addColorStop(0, color(2, 0));
    inner.addColorStop(0.8, color(2, 0.03 + sig.kick * 0.06));
    inner.addColorStop(1, color(0, 0));
    ctx.fillStyle = inner;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // Edge light: the screen edges glow – kick at the bottom, snare at the
  // sides, hats along the top.
  function drawEdge(sig) {
    const calm = sig.beating ? 0 : breathe();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const bottomH = 70 + sig.kick * 150 + calm * 30;
    let g = ctx.createLinearGradient(0, height, 0, height - bottomH);
    g.addColorStop(0, color(0, 0.14 + sig.level * 0.1 + sig.kick * 0.45));
    g.addColorStop(1, color(0, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, height - bottomH, width, bottomH);
    const sideW = 40 + sig.snare * 120 + calm * 16;
    [[0, sideW], [width, width - sideW]].forEach(([x0, x1]) => {
      g = ctx.createLinearGradient(x0, 0, x1, 0);
      g.addColorStop(0, color(1, 0.08 + sig.level * 0.06 + sig.snare * 0.38));
      g.addColorStop(1, color(1, 0));
      ctx.fillStyle = g;
      ctx.fillRect(Math.min(x0, x1), 0, sideW, height);
    });
    const topH = 30 + sig.hat * 40;
    g = ctx.createLinearGradient(0, 0, 0, topH);
    g.addColorStop(0, color(2, 0.05 + sig.hat * 0.16));
    g.addColorStop(1, color(2, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, topH);
    ctx.restore();
  }

  // --- loop ----------------------------------------------------------------

  function frame(now) {
    raf = 0;
    const dt = clamp(last ? now - last : 16, 0, 100);
    last = now;
    syncPalette(now);
    if (colorMix < 1) colorMix = Math.min(1, colorMix + dt / 1400);
    colors = currentColors();
    const position = stepClock(dt, now);
    const sig = conductor.step(view, position, dt, reduce);
    options.onSignal?.({ beat: clamp(sig.kick, 0, 1), energy: sig.level });

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    if (mode === 'horizon') drawHorizon(sig, now);
    else if (mode === 'strings') drawStrings(sig, now);
    else if (mode === 'spectrum') drawSpectrum(sig, dt);
    else if (mode === 'ring') drawRing(sig, now);
    else if (mode === 'edge') drawEdge(sig);
    canvas.style.opacity = String(clamp(sig.level * 1.4, 0, 1));

    idleFrames = !view?.playing && sig.level < 0.01 ? idleFrames + 1 : 0;
    if (idleFrames > 10 || mode === 'off' || document.hidden) {
      stop();
      return;
    }
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (raf || mode === 'off' || document.hidden) return;
    if (!view?.playing && conductor.level() < 0.01) return;
    if (!width) resize();
    last = 0;
    idleFrames = 0;
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    canvas.style.opacity = '0';
    if (!view?.playing) {
      conductor.reset();
      options.onSignal?.({ beat: 0, energy: 0 });
    }
    ripples = [];
    plucks = [];
    echoes = [];
  }

  const onResize = () => resize();
  const onVisibility = () => { if (document.hidden) stop(); else start(); };
  window.addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', onVisibility);
  resize();

  return {
    update(nextView) {
      const trackChanged = (nextView?.trackKey || nextView?.key) !== (view?.trackKey || view?.key);
      view = nextView;
      reported = Number(view?.position) || 0;
      reportedAt = performance.now();
      if (trackChanged) clockReady = false;
      if (view?.playing) start();
    },
    setMode(next) {
      mode = VISUAL_MODES.includes(next) ? next : 'horizon';
      ripples = [];
      plucks = [];
      echoes = [];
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
