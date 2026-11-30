// Visuals driven only by the music.
//
// Every movement comes from measurements of the sound that is actually
// playing (see audio-tap.js → audio-feed.js): loudness, seven frequency
// bands, a 32-band spectrum and onsets for kick, snare and hi-hat. There is
// no clock, no built-in animation and no idle motion: shapes only move by
// the amount the music moves them. Quiet music gives small movements, a slow
// song gives few hits, silence gives a still (and then invisible) picture.
//
// Smoothing is asymmetric – instant attack, short release – so the picture
// follows the music without lag but doesn't flicker.
//
// Colours come from the cover (see palette.js) and blend over when the song
// changes.

export const VISUAL_MODES = Object.freeze(['horizon', 'strings', 'spectrum', 'ring', 'edge', 'pulsar', 'tunnel', 'off']);

const TAU = Math.PI * 2;
const SPEC_BINS = 32;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;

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
  const d = ((b - a) % 360 + 540) % 360 - 180;
  return (a + d * k + 360) % 360;
}

/**
 * Turns raw frames into smooth signals. Pure state machine, no timers:
 * when no frame arrives, every signal falls to zero.
 */
export function createListener() {
  const s = {
    level: 0,
    bands: new Array(7).fill(0),
    spec: new Array(SPEC_BINS).fill(0),
    kick: 0,
    snare: 0,
    hat: 0,
    motion: 0 // accumulated movement – advances only while there is sound
  };
  let lastSerial = -1;
  const follow = (current, target, dt, attack, release) => {
    const tau = target > current ? attack : release;
    return current + (target - current) * (1 - Math.exp(-dt / tau));
  };
  return {
    signals: s,
    /**
     * @param {null|object} frame newest frame or null
     * @param {number} serial frame counter (new onsets only once per frame)
     * @param {number} dt ms since last step
     * @param {number} scale 1, or less for reduced motion
     */
    step(frame, serial, dt, scale = 1) {
      const target = frame || null;
      // Sensitivity scales the measured sound; loud passages stay capped at 1,
      // so a higher setting mostly lifts quiet music.
      const sc = (v) => Math.min(1, (v || 0) * scale);
      s.level = follow(s.level, sc(target?.level), dt, 18, 160);
      for (let i = 0; i < 7; i += 1) s.bands[i] = follow(s.bands[i], sc(target?.bands[i]), dt, 15, 140);
      for (let i = 0; i < SPEC_BINS; i += 1) s.spec[i] = follow(s.spec[i], sc(target?.spec[i]), dt, 12, 120);
      // Onsets: jump up when a new frame reports a hit, then decay quickly.
      const fresh = target && serial !== lastSerial;
      lastSerial = serial;
      s.kick *= Math.exp(-dt / 130);
      s.snare *= Math.exp(-dt / 110);
      s.hat *= Math.exp(-dt / 60);
      if (fresh) {
        s.kick = Math.max(s.kick, sc(target.kick));
        s.snare = Math.max(s.snare, sc(target.snare));
        s.hat = Math.max(s.hat, sc(target.hat));
      }
      // Movement accumulates with the energy of the music – zero when silent.
      s.motion += (dt / 1000) * (s.level * 1.2 + s.kick * 2.2 + s.bands[4] * 0.6);
      return s;
    },
    /** True while anything is still visible. */
    active() {
      return s.level > 0.004 || s.kick > 0.01 || s.snare > 0.01 || s.spec.some((v) => v > 0.01);
    },
    reset() {
      s.level = 0; s.kick = 0; s.snare = 0; s.hat = 0; s.motion = 0;
      s.bands.fill(0); s.spec.fill(0);
      lastSerial = -1;
    }
  };
}

/**
 * @param {object} options
 * @param {HTMLCanvasElement} options.canvas
 * @param {{latest:Function, serial:Function, subscribe:Function}} options.feed
 * @param {() => {x:number,y:number}|null} [options.origin] Dock player icon centre.
 * @param {(signal:{beat:number, energy:number, eq:number[]}) => void} [options.onSignal]
 */
export function createMusicVisuals(options) {
  const { canvas, feed } = options;
  const ctx = canvas?.getContext?.('2d', { alpha: true }) || null;
  if (!ctx || !feed) {
    return { update() {}, setMode() {}, setReducedMotion() {}, setSensitivity() {}, mode: () => 'off', destroy() {} };
  }
  const listener = createListener();
  const sig = listener.signals;
  let mode = 'horizon';
  let reduce = false;
  let sensitivity = 1;
  let view = null;
  let raf = 0;
  let last = 0;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let paletteKey = null;
  let colors = fallbackPalette('');
  let fromColors = colors;
  let toColors = colors;
  let colorMix = 1;
  let lastKick = 0;
  let ripples = [];
  let plucks = [];
  let echoes = [];
  let peaks = new Array(SPEC_BINS).fill(0);
  // Pulsar: spectrum snapshots, newest first. A new row is only taken when
  // the music has moved on (sig.motion), so the ridges travel with the sound.
  let ridges = [];
  let ridgeMotion = 0;
  let waves = [];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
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

  // Spectrum value at a position 0…1 (low → high), interpolated.
  function specAt(u) {
    const x = clamp(u, 0, 1) * (SPEC_BINS - 1);
    const i = Math.floor(x);
    const k = x - i;
    return lerp(sig.spec[i], sig.spec[Math.min(SPEC_BINS - 1, i + 1)], k);
  }

  // --- drawing helpers -------------------------------------------------------

  function drawGlowLine(points, colorIndex, alpha, lineWidth) {
    if (points.length < 2 || alpha < 0.004) return;
    const stroke = (a, w) => {
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
      const g = ctx.createLinearGradient(points[0][0], 0, points[points.length - 1][0], 0);
      g.addColorStop(0, color(colorIndex, 0));
      g.addColorStop(0.18, color(colorIndex, a * 0.8));
      g.addColorStop(0.5, color(colorIndex + 1, a, 0.06));
      g.addColorStop(0.82, color(colorIndex + 2, a * 0.8));
      g.addColorStop(1, color(colorIndex + 2, 0));
      ctx.strokeStyle = g;
      ctx.lineWidth = w;
      ctx.stroke();
    };
    stroke(alpha * 0.16, lineWidth * 7);
    stroke(alpha * 0.32, lineWidth * 2.8);
    stroke(Math.min(1, alpha * 1.1), lineWidth);
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) { ctx.roundRect(x, y, w, h, r); return; }
    ctx.rect(x, y, w, h);
  }

  function horizonBase() {
    const origin = options.origin?.();
    return origin ? clamp(origin.y - 74, height * 0.5, height - 48) : height - 124;
  }

  // --- scenes ----------------------------------------------------------------

  // Horizon: the spectrum drawn as glowing lines above the dock, mirrored
  // from the middle (bass in the centre, treble outside). Kicks send a wave.
  function drawHorizon(now) {
    const baseY = horizonBase();
    const origin = options.origin?.();
    const cx = origin?.x ?? width / 2;
    if (sig.kick > 0.25 && now - lastKick > 140) {
      lastKick = now;
      ripples.push({ born: now, strength: sig.kick, x: cx });
      if (ripples.length > 8) ripples.shift();
    }
    ripples = ripples.filter((r) => now - r.born < 900);
    const speed = width * 1.2;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let k = 0; k < 3; k += 1) {
      const scale = [1, 0.62, 0.38][k];
      const points = [];
      for (let x = 0; x <= width + 4; x += 4) {
        const half = Math.abs(x - cx) / Math.max(cx, width - cx);
        const env = Math.pow(Math.sin(Math.PI * clamp(x / width, 0, 1)), 1.2);
        // Height = loudness of the frequency at this spot; the fine ripple
        // pattern only shifts while the music plays (sig.motion).
        const amp = specAt(half * 0.95 + k * 0.02) * 70 + sig.bands[1] * 16 * (1 - half);
        const wave = 0.65 + 0.35 * Math.sin(half * 26 + sig.motion * (2 + k) + k * 1.9);
        let y = -amp * wave;
        for (const r of ripples) {
          const age = now - r.born;
          const d = Math.abs(x - r.x) - (age / 1000) * speed;
          y -= r.strength * 34 * Math.exp(-(d * d) / 5200) * Math.exp(-age / 380) * (k === 0 ? 1 : 0.55);
        }
        points.push([x, baseY + y * env * scale]);
      }
      const alpha = (sig.level * 0.55 + sig.kick * 0.45) * (1 - k * 0.24);
      drawGlowLine(points, k, alpha, 1.2 + (k === 0 ? sig.kick * 2 : 0));
    }
    const glowA = sig.level * 0.08 + sig.kick * 0.12;
    if (glowA > 0.003) {
      const glow = ctx.createLinearGradient(0, baseY - 20, 0, height);
      glow.addColorStop(0, color(0, 0));
      glow.addColorStop(0.12, color(0, glowA));
      glow.addColorStop(1, color(1, 0));
      ctx.fillStyle = glow;
      ctx.fillRect(0, baseY - 20, width, height - baseY + 20);
    }
    ctx.restore();
  }

  // Strings: one string per frequency band, from bass (bottom) to air (top).
  // Each vibrates as strongly as its band is loud; onsets pluck them.
  function drawStrings(now) {
    const count = 6;
    const top = height * 0.5;
    const gap = (height * 0.36) / (count - 1);
    const hits = [[sig.kick, 5, 1], [sig.snare, 2, 3], [sig.hat, 0, 4]];
    hits.forEach(([value, s, n]) => {
      const lastP = plucks.filter((p) => p.s === s).pop();
      if (value > 0.3 && (!lastP || now - lastP.born > 120)) plucks.push({ s, born: now, amp: 30 * value, n, f: 5 + n * 1.5 });
    });
    plucks = plucks.filter((p) => now - p.born < 1200).slice(-24);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    for (let s = 0; s < count; s += 1) {
      const band = sig.bands[count - s]; // top string = highest band
      const y0 = top + s * gap;
      const mine = plucks.filter((p) => p.s === s);
      let energy = band;
      const points = [];
      for (let x = 0; x <= width + 6; x += 6) {
        const nx = x / width;
        let y = Math.sin(nx * Math.PI) * Math.sin(nx * TAU * (2 + s) + sig.motion * (3 + s)) * band * 14;
        for (const p of mine) {
          const age = (now - p.born) / 1000;
          const damp = Math.exp(-age / 0.35);
          y += p.amp * damp * Math.sin(Math.PI * p.n * nx) * Math.cos(TAU * p.f * age);
          if (x === 0) energy += damp * (p.amp / 30);
        }
        points.push([x, y0 + y]);
      }
      drawGlowLine(points, s, Math.min(0.9, 0.08 * sig.level + energy * 0.6), 1 + Math.min(1.2, energy));
    }
    ctx.restore();
  }

  // Spectrum: the real spectrum as mirrored bars at the bottom edge.
  function drawSpectrum(dt) {
    const half = SPEC_BINS;
    const maxH = height * 0.24;
    for (let b = 0; b < half; b += 1) {
      peaks[b] = sig.spec[b] > peaks[b] ? sig.spec[b] : Math.max(sig.spec[b], peaks[b] - dt / 1400);
    }
    const slot = width / (half * 2);
    const barW = Math.max(3, slot * 0.5);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let side = -1; side <= 1; side += 2) {
      for (let b = 0; b < half; b += 1) {
        const v = sig.spec[b];
        if (v < 0.01 && peaks[b] < 0.01) continue;
        const x = width / 2 + side * (b + 0.5) * slot - barW / 2;
        const h = v * maxH;
        const grad = ctx.createLinearGradient(0, height, 0, height - h);
        grad.addColorStop(0, color(0, 0));
        grad.addColorStop(0.25, color(0, 0.25 + v * 0.4));
        grad.addColorStop(1, color(1, 0.45 + v * 0.45, 0.08));
        ctx.fillStyle = grad;
        roundRect(x, height - h, barW, h + barW, barW / 2);
        ctx.fill();
        const py = height - peaks[b] * maxH - 6;
        ctx.fillStyle = color(2, peaks[b] * 0.7, 0.12);
        roundRect(x, py, barW, 2.5, 1.25);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Ring: the spectrum wrapped around a circle; kicks push echo rings out.
  function drawRing(now) {
    const cx = width / 2;
    const cy = height * 0.5;
    const base = Math.min(width, height) * 0.17;
    if (sig.kick > 0.3 && now - lastKick > 160) {
      lastKick = now;
      echoes.push({ born: now, strength: sig.kick });
      if (echoes.length > 6) echoes.shift();
    }
    echoes = echoes.filter((e) => now - e.born < 1000);
    const R = base * (1 + sig.bands[1] * 0.06 + sig.kick * 0.05);
    const turn = sig.motion * 0.35; // turns only while music plays
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineJoin = 'round';
    for (const e of echoes) {
      const p = (now - e.born) / 1000;
      ctx.beginPath();
      ctx.arc(cx, cy, R * (1 + p * 0.7), 0, TAU);
      ctx.strokeStyle = color(1, e.strength * Math.pow(1 - p, 2) * 0.45);
      ctx.lineWidth = 1 + (1 - p) * 3;
      ctx.stroke();
    }
    for (let k = 0; k < 2; k += 1) {
      const points = [];
      const steps = 192;
      for (let i = 0; i <= steps; i += 1) {
        const th = (i / steps) * TAU;
        const mirrored = Math.abs(((i / steps) * 2) % 2 - 1); // 0 at top → 1 at bottom → 0
        const r = R * (1 - k * 0.06) + specAt(mirrored) * (36 - k * 12);
        points.push([cx + Math.cos(th + turn) * r, cy + Math.sin(th + turn) * r]);
      }
      const alpha = (sig.level * 0.6 + sig.kick * 0.35) * (k ? 0.5 : 1);
      if (alpha < 0.004) continue;
      ctx.beginPath();
      points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      [[alpha * 0.14, 9], [alpha * 0.3, 3.5], [alpha, 1.3 + sig.kick * 1.4]].forEach(([a, w]) => {
        ctx.strokeStyle = color(k, a, 0.04);
        ctx.lineWidth = w;
        ctx.stroke();
      });
    }
    ctx.restore();
  }

  // Edge light: bass glows at the bottom, mids at the sides, treble on top.
  function drawEdge() {
    const bass = Math.max(sig.bands[0], sig.bands[1]);
    const mid = Math.max(sig.bands[3], sig.bands[4]);
    const high = Math.max(sig.bands[5], sig.bands[6]);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const bottomH = 40 + bass * 110 + sig.kick * 60;
    let g = ctx.createLinearGradient(0, height, 0, height - bottomH);
    g.addColorStop(0, color(0, bass * 0.3 + sig.kick * 0.3));
    g.addColorStop(1, color(0, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, height - bottomH, width, bottomH);
    const sideW = 30 + mid * 90 + sig.snare * 40;
    [[0, sideW], [width, width - sideW]].forEach(([x0, x1]) => {
      g = ctx.createLinearGradient(x0, 0, x1, 0);
      g.addColorStop(0, color(1, mid * 0.26 + sig.snare * 0.25));
      g.addColorStop(1, color(1, 0));
      ctx.fillStyle = g;
      ctx.fillRect(Math.min(x0, x1), 0, sideW, height);
    });
    const topH = 24 + high * 46;
    g = ctx.createLinearGradient(0, 0, 0, topH);
    g.addColorStop(0, color(2, high * 0.2 + sig.hat * 0.15));
    g.addColorStop(1, color(2, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, topH);
    ctx.restore();
  }

  // Pulsar: the spectrum as stacked ridgelines, like a pulsar plot. The front
  // row is the sound right now; older rows move back and up as the music
  // goes on. Nearer ridges hide the ones behind them.
  const RIDGE_ROWS = 26;
  const RIDGE_POINTS = 72;
  function drawPulsar() {
    if (!ridges.length || sig.motion - ridgeMotion > 0.05) {
      ridgeMotion = sig.motion;
      const row = new Float32Array(RIDGE_POINTS + 1);
      for (let i = 0; i <= RIDGE_POINTS; i += 1) {
        const u = i / RIDGE_POINTS * 2 - 1;               // -1 … 1
        const a = Math.abs(u);
        // Bass in the middle, treble outside – fine detail from the
        // neighbouring bins so the ridge has the jagged pulsar look.
        const v = specAt(a * 0.9) * 0.7 + specAt(Math.min(1, a * 0.9 + 0.08)) * 0.3 + sig.kick * 0.25 * Math.exp(-a * a * 30);
        row[i] = v;
      }
      ridges.unshift(row);
      if (ridges.length > RIDGE_ROWS) ridges.length = RIDGE_ROWS;
    }
    const cx = width / 2;
    const span = Math.min(width * 0.62, 820);
    const baseY = horizonBase() + 24;
    const gap = Math.min(17, height * 0.024);
    const live = clamp(sig.level * 1.1 + sig.kick * 0.4, 0, 1);
    if (live < 0.004) return;
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (let r = ridges.length - 1; r >= 0; r -= 1) {
      const row = ridges[r];
      const depth = r / RIDGE_ROWS;                        // 0 front … 1 back
      const w = span * (1 - depth * 0.38);
      const y0 = baseY - r * gap * (1 - depth * 0.3);
      const amp = (92 + (r === 0 ? sig.kick * 30 : 0)) * (1 - depth * 0.45);
      const points = [];
      for (let i = 0; i <= RIDGE_POINTS; i += 1) {
        const u = i / RIDGE_POINTS * 2 - 1;
        const env = Math.exp(-(u * u) / 0.26);              // tall in the middle, flat at the ends
        points.push([cx + u * w / 2, y0 - row[i] * amp * env]);
      }
      // Hide what lies behind this ridge.
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.moveTo(points[0][0], y0 + gap);
      points.forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.lineTo(points[points.length - 1][0], y0 + gap);
      ctx.closePath();
      ctx.fillStyle = 'rgba(0,0,0,1)';
      ctx.fill();
      ctx.globalCompositeOperation = 'lighter';
      const alpha = live * Math.pow(1 - depth, 1.35) * (r === 0 ? 1 : 0.78);
      ctx.beginPath();
      points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      [[alpha * 0.14, 6], [alpha * 0.32, 2.6], [Math.min(1, alpha), r === 0 ? 1.5 + sig.kick : 1.1]].forEach(([a, lw]) => {
        const g = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
        g.addColorStop(0, color(r, 0));
        g.addColorStop(0.2, color(r, a * 0.7));
        g.addColorStop(0.5, color(r + 1, a, 0.08));
        g.addColorStop(0.8, color(r + 2, a * 0.7));
        g.addColorStop(1, color(r + 2, 0));
        ctx.strokeStyle = g;
        ctx.lineWidth = lw;
        ctx.stroke();
      });
    }
    ctx.restore();
  }

  // Tunnel: frames shaped like the screen, nested towards the middle. Each
  // frame is one frequency band (bass outside, treble inside) and glows as
  // loud as that band; the outer frame bends with the spectrum. Kicks send
  // a frame flying inwards.
  function framePath(scale, bend = null) {
    const cx = width / 2;
    const cy = height / 2;
    const w = width * scale;
    const h = height * scale;
    const r = Math.min(w, h) * 0.08;
    if (!bend) {
      roundRect(cx - w / 2, cy - h / 2, w, h, r);
      return;
    }
    // Walk round the frame; push each point outwards by the spectrum
    // (mirrored left/right, bass at the bottom, treble at the top).
    const steps = 160;
    ctx.beginPath();
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const th = t * TAU;
      const c = Math.cos(th);
      const sn = Math.sin(th);
      // Superellipse: a rounded rectangle that can be bent smoothly.
      const ex = Math.sign(c) * Math.pow(Math.abs(c), 0.18);
      const ey = Math.sign(sn) * Math.pow(Math.abs(sn), 0.18);
      const u = 1 - (Math.asin(clamp(sn, -1, 1)) / Math.PI + 0.5); // 0 bottom … 1 top
      const push = 1 + bend * specAt(1 - u) * 0.07;
      const x = cx + ex * (w / 2) * push;
      const y = cy + ey * (h / 2) * push;
      if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    }
    ctx.closePath();
  }
  function strokeFrame(colorIndex, alpha, lineWidth) {
    if (alpha < 0.004) return;
    [[alpha * 0.12, lineWidth * 7], [alpha * 0.3, lineWidth * 2.6], [Math.min(1, alpha), lineWidth]].forEach(([a, w]) => {
      ctx.strokeStyle = color(colorIndex, a, 0.05);
      ctx.lineWidth = w;
      ctx.stroke();
    });
  }
  function drawTunnel(now) {
    if (sig.kick > 0.3 && now - lastKick > 150) {
      lastKick = now;
      waves.push({ born: now, strength: sig.kick });
      if (waves.length > 7) waves.shift();
    }
    waves = waves.filter((wave) => now - wave.born < 1100);
    const depthScale = (z) => 0.94 / (1 + z * 2.6);      // z 0 = edge, 1 = far inside
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineJoin = 'round';
    for (let b = 0; b < 7; b += 1) {
      const z = (b + 0.4) / 7;
      const energy = sig.bands[b];
      framePath(depthScale(z) * (1 + energy * 0.012));
      strokeFrame(b, energy * 0.55 * (1 - z * 0.35) + sig.snare * 0.12, 1 + energy * 1.2);
    }
    framePath(depthScale(0.02) * (1 + sig.kick * 0.01), 1 + sig.kick * 0.6);
    strokeFrame(0, sig.level * 0.7 + sig.kick * 0.3, 1.3 + sig.kick * 1.6);
    for (const wave of waves) {
      const p = (now - wave.born) / 1100;
      const z = Math.pow(p, 0.7);
      framePath(depthScale(z));
      strokeFrame(1, wave.strength * Math.pow(1 - p, 1.6) * 0.75, 1 + (1 - p) * 2.2);
    }
    // A soft glow in the vanishing point, as bright as the bass.
    const bass = Math.max(sig.bands[0], sig.bands[1]);
    const glowA = bass * 0.1 + sig.kick * 0.1;
    if (glowA > 0.003) {
      const rad = Math.min(width, height) * 0.22;
      const g = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, rad);
      g.addColorStop(0, color(2, glowA, 0.1));
      g.addColorStop(1, color(2, 0));
      ctx.fillStyle = g;
      ctx.fillRect(width / 2 - rad, height / 2 - rad, rad * 2, rad * 2);
    }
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
    // Only frames while this player is playing count.
    const data = view?.playing ? feed.latest(now) : null;
    listener.step(data, feed.serial(), dt, sensitivity * (reduce ? 0.4 : 1));
    options.onSignal?.({
      beat: clamp(sig.kick, 0, 1),
      energy: sig.level,
      eq: [sig.bands[1], sig.bands[3], sig.bands[4], sig.bands[5]]
    });

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    if (mode === 'horizon') drawHorizon(now);
    else if (mode === 'strings') drawStrings(now);
    else if (mode === 'spectrum') drawSpectrum(dt);
    else if (mode === 'ring') drawRing(now);
    else if (mode === 'edge') drawEdge();
    else if (mode === 'pulsar') drawPulsar();
    else if (mode === 'tunnel') drawTunnel(now);

    if (mode === 'off' || document.hidden || (!data && !listener.active() && !ripples.length && !plucks.length && !echoes.length && !waves.length)) {
      stop();
      return;
    }
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (raf || mode === 'off' || document.hidden) return;
    if (!width) resize();
    last = 0;
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    listener.reset();
    options.onSignal?.({ beat: 0, energy: 0, eq: [0, 0, 0, 0] });
    ripples = [];
    plucks = [];
    echoes = [];
    waves = [];
    ridges = [];
    peaks.fill(0);
  }

  // A new measurement wakes the loop; without music nothing runs at all.
  const unsubscribe = feed.subscribe(() => { if (view?.playing) start(); });
  const onResize = () => resize();
  const onVisibility = () => { if (document.hidden) stop(); else if (view?.playing && feed.latest()) start(); };
  window.addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', onVisibility);
  canvas.style.opacity = '1';
  resize();

  return {
    update(nextView) {
      view = nextView;
      if (view?.playing && feed.latest()) start();
    },
    setMode(next) {
      mode = VISUAL_MODES.includes(next) ? next : 'horizon';
      ripples = [];
      plucks = [];
      echoes = [];
      waves = [];
      ridges = [];
      if (mode === 'off') stop();
      else if (view?.playing && feed.latest()) start();
    },
    setReducedMotion(value) { reduce = !!value; },
    setSensitivity(value) {
      const n = Number(value);
      sensitivity = Number.isFinite(n) ? Math.min(2.5, Math.max(0.25, n)) : 1;
    },
    mode: () => mode,
    destroy() {
      stop();
      unsubscribe();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
    }
  };
}
