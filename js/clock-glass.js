// The "iPhone" clock: tall lock-screen numerals in one of three materials.
//
// Geometry
//   The digits are not a font that gets scaled. Every digit is built from a
//   centre line (straight parts + squarish superellipse arcs) that is offset
//   to both sides – like SF's tall lock-screen numerals: constant stems,
//   slightly thinner horizontals, flat-cut terminals with softly rounded
//   corners. Making the clock taller only lengthens the straight parts; the
//   arcs keep their shape, strokes keep their weight and the colon stays two
//   round dots that move apart.
//
// Rendering (all vector, recomputed synchronously on every change, so the
// clock follows the editor grips live)
//   · one outline path in <defs>; face, rim light, shadow and the clip of the
//     glass backdrop all reference it
//   · Liquid Glass – the wallpaper is refracted through the strokes like
//     through rounded glass rods: backdrop-filter with a displacement map
//     that an SVG data-URL image computes from the outline itself; a
//     specular-lighting filter draws the soft bevel and the rim lines
//   · Frosted glass – the tinted iPhone variant: blurred, brightened
//     wallpaper, a light tint, less refraction, the same bevel
//   · Flat – solid digits in the clock colour

const BASE_SIZE = 120;          // px at clock scale 1
const GLYPH_RATIO = 0.73;       // digit height at stretch 1, relative to the size
const ASPECT = 1.55;            // height : width of a digit at stretch 1
const SVG_NS = 'http://www.w3.org/2000/svg';
export const CLOCK_STRETCH_MAX = 3.2;
export const CLOCK_MATERIALS = Object.freeze(['liquid', 'frosted', 'flat']);
export const CLOCK_STYLE_DEFAULTS = Object.freeze({
  weight: 600,
  material: 'liquid',
  opacity: 0.85,
  stretch: 1
});

let idCounter = 0;

/** Cleans stored clock-style settings. */
export function sanitizeClockStyle(raw = {}) {
  const num = (value, fallback, min, max) => {
    const n = Number(value);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
  };
  return {
    weight: Math.round(num(raw.weight, CLOCK_STYLE_DEFAULTS.weight, 100, 900) / 50) * 50,
    material: CLOCK_MATERIALS.includes(raw.material) ? raw.material : CLOCK_STYLE_DEFAULTS.material,
    opacity: Math.round(num(raw.opacity, CLOCK_STYLE_DEFAULTS.opacity, 0.15, 1) * 100) / 100,
    stretch: Math.round(num(raw.stretch, CLOCK_STYLE_DEFAULTS.stretch, 1, CLOCK_STRETCH_MAX) * 100) / 100
  };
}

// ---------------------------------------------------------------------------
// Geometry helpers
// ---------------------------------------------------------------------------

const SUPER = 2.35;             // superellipse exponent of the arcs (2 = ellipse)
const STEPS_PER_QUARTER = 20;
const r2 = (n) => Math.round(n * 100) / 100;

/** Samples a centre line. `map` transforms points (6 → 9). */
class Centre {
  constructor(map) {
    this.map = map || ((x, y) => [x, y]);
    this.pts = [];
  }

  add(x, y) {
    const [X, Y] = this.map(x, y);
    const last = this.pts[this.pts.length - 1];
    if (!last || Math.hypot(last[0] - X, last[1] - Y) > 1e-3) this.pts.push([X, Y]);
    return this;
  }

  move(x, y) { return this.add(x, y); }

  line(x, y) {
    // A few intermediate points keep the offset normals stable.
    const last = this.pts[this.pts.length - 1];
    if (last) {
      const [lx, ly] = this.inverse(last);
      for (let i = 1; i < 4; i += 1) this.add(lx + (x - lx) * i / 4, ly + (y - ly) * i / 4);
    }
    return this.add(x, y);
  }

  /** Superellipse arc; angles in degrees, 0 = right, 90 = down (screen). */
  arc(cx, cy, rx, ry, a0, a1) {
    const steps = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 90 * STEPS_PER_QUARTER));
    const e = 2 / SUPER;
    for (let i = 0; i <= steps; i += 1) {
      const t = (a0 + (a1 - a0) * i / steps) * Math.PI / 180;
      const c = Math.cos(t);
      const s = Math.sin(t);
      this.add(cx + rx * Math.sign(c) * Math.abs(c) ** e, cy + ry * Math.sign(s) * Math.abs(s) ** e);
    }
    return this;
  }

  cubic(x1, y1, x2, y2, x, y) {
    const last = this.inverse(this.pts[this.pts.length - 1]);
    const [x0, y0] = last;
    for (let i = 1; i <= 28; i += 1) {
      const t = i / 28;
      const u = 1 - t;
      this.add(
        u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x,
        u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y
      );
    }
    return this;
  }

  inverse(point) {
    // All maps used here are involutions (identity or 180° rotation).
    return this.map(point[0], point[1]);
  }
}

/**
 * Outline of a stroked centre line. Horizontal parts are a little thinner
 * than vertical stems, like in SF.
 * Returns an array of rings: [[x, y, roundCorner], …].
 */
function strokeOutline(points, S, Sh, { closed = false, start = 'butt', end = 'butt' } = {}) {
  let pts = points;
  if (closed && pts.length > 2) {
    const [a, b] = [pts[0], pts[pts.length - 1]];
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-2) pts = pts.slice(0, -1);
  }
  const n = pts.length;
  if (n < 2) return [];
  const tangents = pts.map((_, i) => {
    const a = closed ? pts[(i - 1 + n) % n] : pts[Math.max(0, i - 1)];
    const b = closed ? pts[(i + 1) % n] : pts[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    return [dx / len, dy / len];
  });
  const half = (t) => S / 2 - (S - Sh) / 2 * t[0] * t[0];
  const left = [];
  const right = [];
  pts.forEach((p, i) => {
    const t = tangents[i];
    const h = half(t);
    let [x, y] = p;
    if (!closed && ((i === 0 && start === 'ext') || (i === n - 1 && end === 'ext'))) {
      const sign = i === 0 ? -1 : 1;
      x += t[0] * h * sign;
      y += t[1] * h * sign;
    }
    left.push([x - t[1] * h, y + t[0] * h, false]);
    right.push([x + t[1] * h, y - t[0] * h, false]);
  });
  if (closed) return [left, right.reverse()];
  // 'hidden' = a butt end buried inside another stroke: no rounding.
  left[0][2] = start === 'butt';
  right[0][2] = start === 'butt';
  left[n - 1][2] = end === 'butt';
  right[n - 1][2] = end === 'butt';
  return [left.concat(right.reverse())];
}

const ringArea = (ring) => {
  let a = 0;
  for (let i = 0; i < ring.length; i += 1) {
    const p = ring[i];
    const q = ring[(i + 1) % ring.length];
    a += p[0] * q[1] - q[0] * p[1];
  }
  return a / 2;
};

/** SVG path of rings; marked corners get a small rounding of radius `r`. */
function ringsToPath(rings, r, dx, dy) {
  let d = '';
  for (const ring of rings) {
    const m = ring.length;
    for (let i = 0; i < m; i += 1) {
      const p = ring[i];
      const x = p[0] + dx;
      const y = p[1] + dy;
      if (!p[2] || r <= 0) {
        d += `${i ? 'L' : 'M'}${r2(x)} ${r2(y)}`;
        continue;
      }
      const a = ring[(i - 1 + m) % m];
      const b = ring[(i + 1) % m];
      const la = Math.hypot(a[0] - p[0], a[1] - p[1]) || 1;
      const lb = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1;
      const ra = Math.min(r, la / 2);
      const rb = Math.min(r, lb / 2);
      const ax = x + (a[0] - p[0]) / la * ra;
      const ay = y + (a[1] - p[1]) / la * ra;
      const bx = x + (b[0] - p[0]) / lb * rb;
      const by = y + (b[1] - p[1]) / lb * rb;
      d += `${i ? 'L' : 'M'}${r2(ax)} ${r2(ay)}Q${r2(x)} ${r2(y)} ${r2(bx)} ${r2(by)}`;
    }
    d += 'Z';
  }
  return d;
}

// ---------------------------------------------------------------------------
// Glyphs
// ---------------------------------------------------------------------------
//
// Like in a real typeface, round parts are not an offset of one centre line:
// the outer contour and the counter (inner contour) are separate arches. The
// counters of SF's tall numerals are much deeper than the outside – the
// inner arch is ~1.65× as tall as it is wide, the outer one ~0.9× – which is
// what gives the digits their soft, elongated curves (measured from iPhone
// photos of the lock-screen clock).

const ARCH_OUTER = 0.9;         // outer arch height : half width
const ARCH_INNER = 1.65;        // counter arch height : half width
const EXP_OUTER = 2.12;         // outer arch: a touch fuller than an ellipse
const EXP_INNER = 2;            // counter arch: elliptical
const ARCH_STEPS = 48;          // samples per arch (even)

const se = (v, n) => Math.sign(v) * Math.abs(v) ** (2 / n);

/**
 * One arch: the region between an outer and an inner (counter) arch plus
 * their straight legs down to a common depth.
 * dir 1 = arch at the top (opens downwards), -1 = at the bottom.
 * half: 'both' | 'left' | 'right'. `f` (0–1) flattens both arches when the
 * digit is too short for their natural height.
 */
function arch({ x0, x1, y, dir = 1, S, Sh, f = 1, half = 'both' }) {
  const cx = (x0 + x1) / 2;
  const rxo = (x1 - x0) / 2;
  const rxi = Math.max(0.5, rxo - S);
  const ao = Math.max(0.5, ARCH_OUTER * rxo * f);
  const ai = Math.max(0.5, ARCH_INNER * rxi * f);
  const depth = Math.max(ao, Sh + ai);
  const Y = (v) => y + dir * v;
  const outer = [];
  const inner = [];
  for (let i = 0; i <= ARCH_STEPS; i += 1) {
    const t = Math.PI * (1 - i / ARCH_STEPS);   // left → over the top → right
    const c = Math.cos(t);
    const sn = Math.sin(t);
    outer.push([cx + rxo * se(c, EXP_OUTER), Y(ao - ao * se(sn, EXP_OUTER)), false]);
    inner.push([cx + rxi * se(c, EXP_INNER), Y(Sh + ai - ai * se(sn, EXP_INNER)), false]);
  }
  const mid = ARCH_STEPS / 2;
  let ring;
  if (half === 'right') {
    ring = [...outer.slice(mid), [x1, Y(depth), false], [x1 - S, Y(depth), false], ...inner.slice(mid).reverse()];
  } else if (half === 'left') {
    ring = [[x0, Y(depth), false], ...outer.slice(0, mid + 1), ...inner.slice(0, mid + 1).reverse(), [x0 + S, Y(depth), false]];
  } else {
    ring = [[x0, Y(depth), false], ...outer, [x1, Y(depth), false], [x1 - S, Y(depth), false], ...inner.reverse(), [x0 + S, Y(depth), false]];
  }
  return { ring, depth, ai, ao };
}

/** How much an arch must be flattened to fit into `avail` px. */
function archFit(avail, width, S, Sh) {
  const rxo = width / 2;
  const rxi = Math.max(0.5, rxo - S);
  return Math.max(0.12, Math.min(1, (avail - Sh) / (ARCH_INNER * rxi), avail / (ARCH_OUTER * rxo)));
}

/** Keeps the part of a ring with y ≤ yMax (Sutherland–Hodgman). */
function clipBelow(ring, yMax) {
  const out = [];
  for (let i = 0; i < ring.length; i += 1) {
    const p = ring[i];
    const q = ring[(i + 1) % ring.length];
    const inP = p[1] <= yMax;
    const inQ = q[1] <= yMax;
    if (inP) out.push(p);
    if (inP !== inQ) {
      const t = (yMax - p[1]) / (q[1] - p[1]);
      out.push([p[0] + (q[0] - p[0]) * t, yMax, true]);
    }
  }
  return out;
}

/**
 * Builds one character. Coordinates: glyph box [0, w] × [0, H], y down.
 * @returns {{w:number, pieces:Array<Array>}|null} pieces = arrays of rings
 */
function glyph(ch, W, H, S) {
  const Sh = S * 0.84;           // horizontal stroke thickness
  const hs = S / 2;
  const hh = Sh / 2;
  const pieces = [];
  let map = (x, y) => [x, y];
  const ring = (points) => pieces.push([points.map(([x, y, round]) => [...map(x, y), round === true])]);
  /** Rectangle; `round` = [tl, tr, br, bl] corner rounding. */
  const rect = (x0, y0, x1, y1, round = [true, true, true, true]) => {
    if (y1 - y0 < 0.01 || x1 - x0 < 0.01) return;
    ring([[x0, y0, round[0]], [x1, y0, round[1]], [x1, y1, round[2]], [x0, y1, round[3]]]);
  };
  const plain = [false, false, false, false];
  const roundBottom = [false, false, true, true];
  const roundTop = [true, true, false, false];
  const A = (o) => arch({ S, Sh, ...o });
  const fit = (avail, width = W) => archFit(avail, width, S, Sh);

  switch (ch) {
    case ':': {
      const r = S * 0.56;
      for (const cy of [H * 0.29, H * 0.71]) {
        const pts = [];
        for (let i = 0; i < 64; i += 1) {
          const t = i / 64 * Math.PI * 2;
          pts.push([r + Math.cos(t) * r, cy + Math.sin(t) * r, false]);
        }
        ring(pts);
      }
      return { w: r * 2, pieces };
    }
    case '0': {
      const f = fit(H / 2);
      const top = A({ x0: 0, x1: W, y: 0, f });
      const bot = A({ x0: 0, x1: W, y: H, dir: -1, f });
      ring(top.ring);
      ring(bot.ring);
      rect(0, top.depth, S, H - bot.depth, plain);
      rect(W - S, top.depth, W, H - bot.depth, plain);
      return { w: W, pieces };
    }
    case '1': {
      const w = S + W * 0.34;
      rect(w - S, 0, w, H);
      // Flag: a parallelogram running down-left from the stem's top corner.
      const fy = W * 0.2 + H * 0.02;
      const tv = Sh * 1.12;
      ring([[w - S * 0.4, 0, false], [w - S, 0, false], [0, fy, true], [0, fy + tv, true], [w - S, tv, false], [w - S * 0.4, tv, false]]);
      return { w, pieces };
    }
    case '2': {
      const top = A({ x0: 0, x1: W, y: 0, f: fit(H * 0.42) });
      ring(top.ring);
      rect(0, top.depth, S, Math.max(top.depth + S * 0.3, H * 0.25), roundBottom);
      const ym = top.depth + (H - top.depth) * 0.05;
      rect(W - S, top.depth, W, ym, plain);
      const xe = hs + S * 0.15;
      const ye = H - hh;
      const c = new Centre().move(W - hs, ym - S * 0.5).line(W - hs, ym)
        .cubic(W - hs, ym + (ye - ym) * 0.3, xe + (W - hs - xe) * 0.52, ym + (ye - ym) * 0.52, xe, ye);
      pieces.push(strokeOutline(c.pts, S, Sh, { start: 'hidden', end: 'hidden' }));
      rect(0, H - Sh, W, H);
      return { w: W, pieces };
    }
    case '3': {
      const m = H * 0.455;
      const xu = W * 0.965;
      const cq = W * 0.45;
      const fu = fit((m + hh) / 2, xu);
      const top = A({ x0: 0, x1: xu, y: 0, f: fu });
      ring(top.ring);
      rect(0, top.depth, S, Math.min(m - hh, Math.max(top.depth + S * 0.3, H * 0.24)), roundBottom);
      const q1 = A({ x0: 2 * cq - xu, x1: xu, y: m + hh, dir: -1, f: fu, half: 'right' });
      ring(q1.ring);
      rect(xu - S, top.depth, xu, m + hh - q1.depth, plain);
      rect(W * 0.36, m - hh, cq + 0.5, m + hh, [true, false, false, true]);
      const fl = fit((H - m + hh) / 2);
      const q2 = A({ x0: 2 * cq - W, x1: W, y: m - hh, f: fl, half: 'right' });
      ring(q2.ring);
      const bot = A({ x0: 0, x1: W, y: H, dir: -1, f: fl });
      ring(bot.ring);
      rect(W - S, m - hh + q2.depth, W, H - bot.depth, plain);
      rect(0, Math.max(m + hh, Math.min(H - bot.depth - S * 0.3, H * 0.77)), S, H - bot.depth, roundTop);
      return { w: W, pieces };
    }
    case '4': {
      const xs = W * 0.69;
      const yb = H * 0.69;
      rect(xs - hs, 0, xs + hs, H);
      rect(0, yb - hh, W, yb + hh);
      const Sd = S * 0.92;
      let hw = Sd / 2;
      for (let i = 0; i < 3; i += 1) {
        const dx = (xs + hs - hw) - hw;
        hw = Sd / 2 / Math.cos(Math.atan2(dx, yb));
      }
      ring([[xs + hs - 2 * hw, 0, true], [xs + hs, 0, true], [2 * hw, yb, false], [0, yb, false]]);
      return { w: W, pieces };
    }
    case '5': {
      const bowlTop = H * 0.4;
      const f = fit((H - bowlTop) / 2);
      rect(0, 0, W * 0.96, Sh);
      const right = A({ x0: 0, x1: W, y: bowlTop, f, half: 'right' });
      ring(right.ring);
      const left = A({ x0: 0, x1: W, y: bowlTop, f, half: 'left' });
      const y5 = bowlTop + Sh + left.ai * 0.45;
      ring(clipBelow(left.ring, y5));
      rect(0, Sh * 0.5, S, y5, [false, false, false, true]);
      const bot = A({ x0: 0, x1: W, y: H, dir: -1, f });
      ring(bot.ring);
      rect(W - S, bowlTop + right.depth, W, H - bot.depth, plain);
      rect(0, Math.max(y5 + S, Math.min(H - bot.depth - S * 0.3, H * 0.78)), S, H - bot.depth, roundTop);
      return { w: W, pieces };
    }
    case '6':
    case '9': {
      // 9 is the 6 turned upside down.
      if (ch === '9') map = (x, y) => [W - x, H - y];
      const term = H * 0.29;
      const top = A({ x0: 0, x1: W, y: 0, f: fit(term - S * 0.3) });
      ring(top.ring);
      rect(W - S, top.depth, W, Math.max(term, top.depth + S * 0.2), roundBottom);
      const bowlTop = H * 0.373;
      const fb = fit((H - bowlTop) / 2);
      const bowl = A({ x0: 0, x1: W, y: bowlTop, f: fb });
      const bot = A({ x0: 0, x1: W, y: H, dir: -1, f: fb });
      ring(bowl.ring);
      ring(bot.ring);
      rect(0, top.depth, S, H - bot.depth, plain);
      rect(W - S, bowlTop + bowl.depth, W, H - bot.depth, plain);
      return { w: W, pieces };
    }
    case '7': {
      const w = W * 0.92;
      let hw = hs;
      let tan = 0;
      for (let i = 0; i < 3; i += 1) {
        const dx = (w - hw) - (hw + w * 0.11);
        tan = dx / H;
        hw = hs / Math.cos(Math.atan(tan));
      }
      const xt = w - hw;
      const xb = hw + w * 0.11;
      ring([[0, 0, true], [w, 0, true], [w - Sh * tan, Sh, false], [0, Sh, true]]);
      ring([[xt - hw, 0, false], [xt + hw, 0, true], [xb + hw, H, true], [xb - hw, H, true]]);
      return { w, pieces };
    }
    case '8': {
      const waist = H * 0.455;
      const x0 = W * 0.04;
      const x1 = W - W * 0.04;
      const ht = waist + hh;
      const ft = fit(ht / 2, x1 - x0);
      const t1 = A({ x0, x1, y: 0, f: ft });
      const t2 = A({ x0, x1, y: ht, dir: -1, f: ft });
      ring(t1.ring);
      ring(t2.ring);
      rect(x0, t1.depth, x0 + S, ht - t2.depth, plain);
      rect(x1 - S, t1.depth, x1, ht - t2.depth, plain);
      const yb = waist - hh;
      const fb = fit((H - yb) / 2);
      const b1 = A({ x0: 0, x1: W, y: yb, f: fb });
      const b2 = A({ x0: 0, x1: W, y: H, dir: -1, f: fb });
      ring(b1.ring);
      ring(b2.ring);
      rect(0, yb + b1.depth, S, H - b2.depth, plain);
      rect(W - S, yb + b1.depth, W, H - b2.depth, plain);
      return { w: W, pieces };
    }
    default:
      return null;
  }
}

/**
 * Lays out a time string. All numbers in px.
 * @returns {{width:number, height:number, pad:number, H:number, S:number, W:number, d:string, dots:Array}}
 */
export function layoutClock(text, { size = BASE_SIZE, stretch = 1, weight = 600 } = {}) {
  const H1 = size * GLYPH_RATIO;
  const H = H1 * stretch;
  const w = (weight - 100) / 800;
  const W = (H1 / ASPECT) * (0.94 + w * 0.12);
  const S = W * (0.07 + w * 0.33);
  const pad = Math.ceil(Math.max(S * 0.9, size * 0.08));
  const corner = S * 0.13;
  let x = 0;
  let previous = null;
  let d = '';
  const dots = [];
  for (const ch of String(text || '')) {
    const g = glyph(ch, W, H, S);
    if (!g) continue;
    if (previous) x += previous === ':' || ch === ':' ? W * 0.135 : W * 0.09;
    for (const rings of g.pieces) {
      // Same orientation for every piece, so overlapping pieces unite
      // under the nonzero fill rule.
      const area = rings.reduce((sum, ring) => sum + ringArea(ring), 0);
      const oriented = area < 0 ? rings.map((ring) => ring.slice().reverse()) : rings;
      d += ringsToPath(oriented, corner, pad + x, pad);
    }
    if (ch === ':') dots.push({ x: pad + x + g.w / 2, y: [pad + H * 0.29, pad + H * 0.71], r: g.w / 2 });
    x += g.w;
    previous = ch;
  }
  return { width: Math.ceil(x + pad * 2), height: Math.ceil(H + pad * 2), pad, H, S, W, d, dots };
}

/**
 * Displacement map as an SVG image: the image blurs its own outline into a
 * rounded height field and turns the slope into R (x) and G (y).
 */
function refractionMap(layout) {
  const { width, height, d, S } = layout;
  const sigma = Math.max(1.2, S * 0.3);
  const k = r2(0.375 * sigma * 1.25);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`
    + `<filter id="n" x="0" y="0" width="${width}" height="${height}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">`
    + '<feFlood flood-color="#000" result="bg"/><feComposite in="SourceGraphic" in2="bg" result="s"/>'
    + '<feColorMatrix in="s" type="matrix" values="1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 0 0 0 0 1" result="a"/>'
    + `<feGaussianBlur in="a" stdDeviation="${r2(sigma)}" result="h"/>`
    + '<feOffset in="h" dx="-1.5" result="l"/><feOffset in="h" dx="1.5" result="r"/>'
    + '<feOffset in="h" dy="-1.5" result="u"/><feOffset in="h" dy="1.5" result="o"/>'
    + `<feComposite in="l" in2="r" operator="arithmetic" k2="${k}" k3="-${k}" k4="0.5" result="gx"/>`
    + `<feComposite in="u" in2="o" operator="arithmetic" k2="${k}" k3="-${k}" k4="0.5" result="gy"/>`
    + '<feColorMatrix in="gx" type="matrix" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 .5 0 0 0 0 1" result="x"/>'
    + '<feColorMatrix in="gy" type="matrix" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 0 1" result="y"/>'
    + '<feComposite in="x" in2="y" operator="arithmetic" k2="1" k3="1" result="m"/>'
    + `<feGaussianBlur in="m" stdDeviation="${r2(Math.max(0.8, S * 0.05))}"/></filter>`
    + `<g filter="url(#n)"><rect width="${width}" height="${height}" fill="none"/><path fill="#fff" d="${d}"/></g></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

function el(tag, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}

function svg(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  return node;
}

const setAttrs = (node, attrs) => {
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
};

/**
 * @param {HTMLElement} host  Element that receives the clock.
 */
export function createGlassClock(host) {
  const id = `hush-clock-${(idCounter += 1)}`;
  const root = el('div', 'cg');
  const date = el('div', 'cg-date');
  const time = el('div', 'cg-time');
  const backdrop = el('div', 'cg-backdrop');
  const art = svg('svg', { class: 'cg-svg', 'aria-hidden': 'true' });
  const defs = svg('defs');

  const shape = svg('path', { id: `${id}-shape`, 'clip-rule': 'nonzero' });
  const clip = svg('clipPath', { id: `${id}-clip` });
  clip.append(svg('use', { href: `#${shape.id}` }));

  // Refraction (backdrop-filter: url(#…-refract)).
  const refract = svg('filter', { id: `${id}-refract`, x: 0, y: 0, filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' });
  const mapImage = svg('feImage', { result: 'map', x: 0, y: 0, preserveAspectRatio: 'none' });
  const displace = svg('feDisplacementMap', { in: 'SourceGraphic', in2: 'map', scale: 0, xChannelSelector: 'R', yChannelSelector: 'G', result: 'bent' });
  const soften = svg('feGaussianBlur', { in: 'bent', stdDeviation: 0.6 });
  refract.append(mapImage, displace, soften);

  // Bevel of a rounded glass rod, built from shifted soft copies of the
  // outline (smooth, no lighting-filter grain): a bright band along the
  // edges facing the light (top left), a weaker one on the far side, a fine
  // rim line and the thin inner contour line of the iPhone glass digits.
  const bevel = svg('filter', { id: `${id}-bevel`, x: 0, y: 0, filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' });
  const bevelBlur = svg('feGaussianBlur', { in: 'SourceAlpha', result: 'soft' });
  const offA = svg('feOffset', { in: 'soft', result: 'oa' });
  const offB = svg('feOffset', { in: 'soft', result: 'ob' });
  const rimErode = svg('feMorphology', { in: 'SourceAlpha', operator: 'erode', result: 'e0' });
  const lineErode1 = svg('feMorphology', { in: 'SourceAlpha', operator: 'erode', result: 'e1' });
  const lineErode2 = svg('feMorphology', { in: 'SourceAlpha', operator: 'erode', result: 'e2' });
  const lineBlur = svg('feGaussianBlur', { in: 'line0', result: 'line' });
  const mix = svg('feComposite', { in: 'hi', in2: 'edges', operator: 'arithmetic', k2: 1, k3: 1, result: 'light' });
  const hiMix = svg('feComposite', { in: 'ha', in2: 'hb', operator: 'arithmetic', k2: 1, k3: 0.45, result: 'hi' });
  const edgeMix = svg('feComposite', { in: 'ring', in2: 'line', operator: 'arithmetic', k2: 1, k3: 0.6, result: 'edges' });
  const bevelFlood = svg('feFlood', { 'flood-color': '#fff', result: 'white' });
  bevel.append(
    bevelBlur, offA, offB,
    svg('feComposite', { in: 'SourceAlpha', in2: 'oa', operator: 'out', result: 'ha' }),
    svg('feComposite', { in: 'SourceAlpha', in2: 'ob', operator: 'out', result: 'hb' }),
    hiMix,
    rimErode,
    svg('feComposite', { in: 'SourceAlpha', in2: 'e0', operator: 'out', result: 'ring' }),
    lineErode1, lineErode2,
    svg('feComposite', { in: 'e1', in2: 'e2', operator: 'out', result: 'line0' }),
    lineBlur,
    edgeMix,
    mix,
    bevelFlood,
    svg('feComposite', { in: 'white', in2: 'light', operator: 'in' })
  );

  // Soft shadow under the glass – only outside the digits.
  const shadowFilter = svg('filter', { id: `${id}-shadow`, x: '-20%', y: '-20%', width: '140%', height: '150%' });
  const shadowBlur = svg('feGaussianBlur', { in: 'SourceAlpha' });
  const shadowOffset = svg('feOffset', { result: 'b' });
  shadowFilter.append(shadowBlur, shadowOffset,
    svg('feFlood', { 'flood-color': '#000' }),
    svg('feComposite', { in2: 'b', operator: 'in', result: 's' }),
    svg('feComposite', { in: 's', in2: 'SourceAlpha', operator: 'out' }));

  defs.append(shape, clip, refract, bevel, shadowFilter);
  const shadow = svg('use', { class: 'cg-shadow', href: `#${shape.id}`, filter: `url(#${id}-shadow)` });
  const face = svg('use', { class: 'cg-face', href: `#${shape.id}` });
  const rim = svg('use', { class: 'cg-rim', href: `#${shape.id}`, filter: `url(#${id}-bevel)` });
  art.append(defs, shadow, face, rim);
  time.append(backdrop, art);
  root.append(date, time);
  host.replaceChildren(root);
  backdrop.style.clipPath = `url(#${id}-clip)`;

  let last = '';
  let lastShape = '';

  /**
   * @param {object} o
   * @param {string} o.time    e.g. "9:41"
   * @param {string} o.date    e.g. "Mo. 30. Nov."
   * @param {number} o.weight  100–900
   * @param {string} o.material liquid | frosted | flat
   * @param {number} o.opacity 0.15–1
   * @param {number} o.stretch 1–3.2 (taller digits, same width)
   * @param {string} o.color   clock colour (flat material, date)
   * @param {number} [o.scale] size factor (1 = 120 px)
   */
  function update(o) {
    const style = sanitizeClockStyle(o);
    const key = JSON.stringify([o.time, o.date, style, o.color, o.scale]);
    if (key === last) return;
    last = key;
    const size = BASE_SIZE * Math.min(4, Math.max(0.4, Number(o.scale) || 1));
    const material = style.material;
    const color = o.color || '#f4f4f7';
    const opacity = style.opacity;

    const shapeKey = JSON.stringify([o.time, size, style.stretch, style.weight]);
    const layout = layoutClock(o.time || '', { size, stretch: style.stretch, weight: style.weight });
    const { width, height, S } = layout;
    if (shapeKey !== lastShape) {
      lastShape = shapeKey;
      shape.setAttribute('d', layout.d);
      time.style.width = `${width}px`;
      time.style.height = `${height}px`;
      setAttrs(art, { width, height, viewBox: `0 0 ${width} ${height}` });
      for (const node of [refract, bevel, mapImage]) setAttrs(node, { width, height });
      mapImage.setAttribute('href', refractionMap(layout));
      const off = Math.max(0.8, S * 0.11);
      bevelBlur.setAttribute('stdDeviation', r2(Math.max(0.7, S * 0.1)));
      setAttrs(offA, { dx: r2(off), dy: r2(off * 1.25) });
      setAttrs(offB, { dx: r2(-off * 0.8), dy: r2(-off) });
      rimErode.setAttribute('radius', r2(Math.max(0.55, S * 0.03)));
      const inset = Math.max(1.4, S * 0.085);
      lineErode1.setAttribute('radius', r2(inset));
      lineErode2.setAttribute('radius', r2(inset + Math.max(0.6, S * 0.03)));
      lineBlur.setAttribute('stdDeviation', r2(Math.max(0.35, S * 0.012)));
      shadowBlur.setAttribute('stdDeviation', r2(Math.max(2, S * 0.35)));
      shadowOffset.setAttribute('dy', r2(Math.max(1.5, S * 0.22)));
    }

    root.dataset.material = material;
    root.style.setProperty('--cg-size', `${r2(size)}px`);
    root.style.setProperty('--cg-color', color);
    root.style.setProperty('--cg-opacity', String(opacity));
    root.style.setProperty('--cg-weight', String(style.weight));
    root.style.setProperty('--cg-pad', `${layout.pad}px`);
    date.textContent = o.date || '';

    // Material
    const glass = material !== 'flat';
    backdrop.hidden = !glass;
    rim.style.display = glass ? '' : 'none';
    if (glass) {
      const liquid = material === 'liquid';
      displace.setAttribute('scale', r2(S * (liquid ? 1.25 : 0.55)));
      const filter = liquid
        ? `url(#${id}-refract) brightness(1.06) saturate(1.1)`
        : `blur(${r2(Math.max(4, S * 0.5))}px) url(#${id}-refract) brightness(1.18) saturate(1.45)`;
      backdrop.style.backdropFilter = filter;
      backdrop.style.webkitBackdropFilter = filter;
      const strength = 0.45 + 0.55 * opacity;
      setAttrs(hiMix, { k2: r2((liquid ? 0.4 : 0.3) * strength), k3: r2((liquid ? 0.16 : 0.1) * strength) });
      setAttrs(edgeMix, { k2: r2((liquid ? 0.32 : 0.3) * strength), k3: r2((liquid ? 0.26 : 0.12) * strength) });
    }
    const tint = material === 'flat' ? opacity : material === 'frosted' ? 0.16 + 0.3 * opacity : 0.02 + 0.06 * opacity;
    face.style.fill = material === 'flat' ? color : '#ffffff';
    face.style.opacity = String(r2(tint));
    shadow.style.opacity = String(material === 'flat' ? 0.24 : material === 'frosted' ? 0.14 : 0.1);
  }

  return {
    element: root,
    update,
    refresh() { last = ''; lastShape = ''; },
    destroy() { root.remove(); }
  };
}
