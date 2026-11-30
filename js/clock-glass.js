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

/**
 * Rounds the marked corners of a ring. The radius is measured along the
 * contour (not just to the next sample point), so corners next to a curve –
 * cut terminals on an arch – get the same soft rounding as rectangle
 * corners. Neighbouring rounded corners share the edge between them; a
 * sharp unmarked corner is never swallowed.
 * Returns path commands: ['M'|'L', x, y] and ['Q', cx, cy, x, y].
 */
function roundRing(ring, r) {
  const m = ring.length;
  const at = (i) => ring[((i % m) + m) % m];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const turn = (i) => {
    const a = at(i - 1);
    const p = at(i);
    const b = at(i + 1);
    const ux = p[0] - a[0];
    const uy = p[1] - a[1];
    const vx = b[0] - p[0];
    const vy = b[1] - p[1];
    const lu = Math.hypot(ux, uy) || 1;
    const lv = Math.hypot(vx, vy) || 1;
    return Math.acos(Math.max(-1, Math.min(1, (ux * vx + uy * vy) / (lu * lv))));
  };
  const SHARP = 0.6;               // rad – unmarked corners sharper than this stay intact
  /** Free length from corner i walking in direction `dir`. */
  const reach = (i, dir) => {
    let d = 0;
    for (let k = 1; k < m; k += 1) {
      const j = i + dir * k;
      d += dist(at(j - dir), at(j));
      if (at(j)[2]) return Math.min(r, d / 2);
      if (turn(j) > SHARP) return Math.min(r, d * 0.92);
      if (d >= r) return r;
    }
    return Math.min(r, d / 2);
  };
  /** Point at arc length `len` from corner i in direction `dir`; plus the vertices passed. */
  const walk = (i, dir, len) => {
    let left = len;
    let k = 0;
    for (;;) {
      const a = at(i + dir * k);
      const b = at(i + dir * (k + 1));
      const l = dist(a, b);
      if (l >= left || k > m) {
        const t = l ? left / l : 0;
        return { point: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], passed: k };
      }
      left -= l;
      k += 1;
    }
  };
  const corners = new Map();
  const skip = new Set();
  for (let i = 0; i < m; i += 1) {
    if (!ring[i][2] || r <= 0) continue;
    const rr = Math.min(reach(i, -1), reach(i, 1));
    if (rr < 0.05) continue;
    const a = walk(i, -1, rr);
    const b = walk(i, 1, rr);
    for (let k = 1; k <= a.passed; k += 1) skip.add(((i - k) % m + m) % m);
    for (let k = 1; k <= b.passed; k += 1) skip.add((i + k) % m);
    corners.set(i, [a.point, b.point]);
  }
  const out = [];
  for (let i = 0; i < m; i += 1) {
    if (skip.has(i) && !corners.has(i)) continue;
    const p = ring[i];
    const c = corners.get(i);
    if (c) {
      out.push([out.length ? 'L' : 'M', c[0][0], c[0][1]], ['Q', p[0], p[1], c[1][0], c[1][1]]);
    } else {
      out.push([out.length ? 'L' : 'M', p[0], p[1]]);
    }
  }
  return out;
}

/** SVG path of rings; marked corners are rounded with radius `r`. */
function ringsToPath(rings, r, dx, dy) {
  let d = '';
  for (const ring of rings) {
    if (ring.length < 3) continue;
    for (const c of roundRing(ring, r)) {
      d += c[0] === 'Q'
        ? `Q${r2(c[1] + dx)} ${r2(c[2] + dy)} ${r2(c[3] + dx)} ${r2(c[4] + dy)}`
        : `${c[0]}${r2(c[1] + dx)} ${r2(c[2] + dy)}`;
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

const CORNER = 0.36;            // radius of rounded ends and corners : stroke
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
function arch({ x0, x1, y, dir = 1, S, Sh, f = 1, half = 'both', minDepth = 0, innerHeight = 0 }) {
  const cx = (x0 + x1) / 2;
  const rxo = (x1 - x0) / 2;
  const rxi = Math.max(0.5, rxo - S);
  const ao = Math.max(0.5, ARCH_OUTER * rxo * f);
  const ai = Math.max(0.5, innerHeight || ARCH_INNER * rxi * f);
  const depth = Math.max(ao, Sh + ai, minDepth);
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
  return { ring, depth, ai, ao, outer, cx };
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

/** x of the half of an outer arch on `side` (1 right, -1 left) at height y. */
function xOnArch(a, side, y) {
  const pts = a.outer.filter((p) => (p[0] - a.cx) * side >= 0);
  for (let i = 0; i < pts.length - 1; i += 1) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    if ((y - y0) * (y - y1) <= 0 && y0 !== y1) return x0 + (x1 - x0) * (y - y0) / (y1 - y0);
  }
  return null;
}

/**
 * Smooths the notch where two stacked outer arches meet (waist of 8 and 3).
 * `upper` closes a bowl from below, `lower` opens the next bowl; the piece
 * fills the V between them up to a soft quadratic curve, so the outline
 * flows through the waist instead of breaking into a sharp kink.
 */
function waistFillet(upper, lower, side, yTop, yBot, d) {
  const xa = (y) => xOnArch(upper, side, y);
  const xb = (y) => xOnArch(lower, side, y);
  let lo = yTop;
  let hi = yBot;
  const diff = (y) => {
    const a = xa(y);
    const b = xb(y);
    return a === null || b === null ? null : (a - b) * side;
  };
  // Upper contour runs outside above the crossing, the lower one below it.
  for (let i = 0; i < 40; i += 1) {
    const m = (lo + hi) / 2;
    const v = diff(m);
    if (v === null) return null;
    if (v > 0) lo = m; else hi = m;
  }
  const yv = (lo + hi) / 2;
  const y1 = yv - d;
  const y2 = yv + d;
  const x1 = xa(y1);
  const x2 = xb(y2);
  if (x1 === null || x2 === null) return null;
  const e = Math.max(0.2, d * 0.04);
  const s1 = (xa(y1 + e) - xa(y1 - e)) / (2 * e);   // dx/dy at the start
  const s2 = (xb(y2 + e) - xb(y2 - e)) / (2 * e);
  // Control point: intersection of both tangents.
  let cy = s1 === s2 ? yv : (x2 - x1 + s1 * y1 - s2 * y2) / (s1 - s2);
  cy = Math.min(y2, Math.max(y1, cy));
  const cxp = x1 + s1 * (cy - y1);
  const ring = [];
  for (let i = 0; i <= 16; i += 1) {
    const t = i / 16;
    const u = 1 - t;
    ring.push([u * u * x1 + 2 * u * t * cxp + t * t * x2, u * u * y1 + 2 * u * t * cy + t * t * y2, false]);
  }
  for (let i = 1; i <= 8; i += 1) {
    const y = y2 - (y2 - yv) * i / 8;
    ring.push([xb(y), y, false]);
  }
  for (let i = 1; i < 8; i += 1) {
    const y = yv - (yv - y1) * i / 8;
    ring.push([xa(y), y, false]);
  }
  // Pull the hidden side a little inside so the piece overlaps the arches.
  ring.push([xa(y1) - side * 0.5, y1, false]);
  return ring;
}

/**
 * Fills an inner (concave) corner at P with a soft curve. u and v are the
 * directions of the two edges leaving P; the notch lies between them.
 */
function innerFillet(P, u, v, r) {
  const n = (d) => {
    const l = Math.hypot(d[0], d[1]) || 1;
    return [d[0] / l, d[1] / l];
  };
  const [ux, uy] = n(u);
  const [vx, vy] = n(v);
  const e = Math.max(0.4, r * 0.08);   // overlap into the solid parts
  const A = [P[0] + ux * r, P[1] + uy * r];
  const B = [P[0] + vx * r, P[1] + vy * r];
  const ring = [[P[0] - (ux + vx) * e, P[1] - (uy + vy) * e, false], [A[0] - vx * e, A[1] - vy * e, false]];
  for (let i = 0; i <= 12; i += 1) {
    const t = i / 12;
    const w = 1 - t;
    ring.push([w * w * A[0] + 2 * w * t * P[0] + t * t * B[0], w * w * A[1] + 2 * w * t * P[1] + t * t * B[1], false]);
  }
  ring.push([B[0] - ux * e, B[1] - uy * e, false]);
  return ring;
}

/** Keeps the part of a ring with y ≥ yMin; the cut corners get rounded. */
function clipAbove(ring, yMin) {
  return clipBelow(ring.map(([x, y, r]) => [x, -y, r]), -yMin).map(([x, y, r]) => [x, -y, r]);
}

/** Keeps the part of a ring with x ≥ xMin. */
function clipLeft(ring, xMin) {
  const out = [];
  for (let i = 0; i < ring.length; i += 1) {
    const p = ring[i];
    const q = ring[(i + 1) % ring.length];
    const inP = p[0] >= xMin;
    const inQ = q[0] >= xMin;
    if (inP) out.push(p);
    if (inP !== inQ) {
      const t = (xMin - p[0]) / (q[0] - p[0]);
      out.push([xMin, p[1] + (q[1] - p[1]) * t, false]);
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
      // Soft inner corner where the flag meets the stem.
      ring(innerFillet([w - S, tv], [0, 1], [-(w - S), fy], S * 0.45));
      return { w, pieces };
    }
    case '2': {
      const top = A({ x0: 0, x1: W, y: 0, f: fit(H * 0.42) });
      ring(top.ring);
      rect(0, top.depth, S, Math.max(top.depth + S * 0.3, H * 0.25), roundBottom);
      const ym = top.depth + (H - top.depth) * 0.05;
      rect(W - S, top.depth, W, ym, plain);
      // The diagonal's outer (left) edge runs straight into the left end of
      // the base – no step, no spur.
      const yBase = H - Sh;
      const ye = H - hh * 0.5;
      const diagonal = (xe) => {
        const c = new Centre().move(W - hs, Math.min(ym - 0.5, Math.max(top.depth, ym - S * 0.5))).line(W - hs, ym)
          .cubic(W - hs, ym + (ye - ym) * 0.3, xe + (W - hs - xe) * 0.52, ym + (ye - ym) * 0.52, xe, ye);
        return strokeOutline(c.pts, S, Sh, { start: 'hidden', end: 'hidden' });
      };
      const leftEdgeAt = (rings, y) => {
        let best = Infinity;
        for (const r of rings) {
          for (let i = 0; i < r.length; i += 1) {
            const p = r[i];
            const q = r[(i + 1) % r.length];
            if ((y - p[1]) * (y - q[1]) <= 0 && p[1] !== q[1]) best = Math.min(best, p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]));
          }
        }
        return best;
      };
      let xe = hs;
      for (let i = 0; i < 4; i += 1) xe -= leftEdgeAt(diagonal(xe), yBase);
      // It only reaches into the base, so the base's rounded bottom-left
      // corner stays intact.
      const diag = diagonal(xe).map((r) => clipBelow(clipLeft(r, 0), yBase + Sh * 0.5));
      pieces.push(diag);
      rect(0, yBase, W, H, [false, true, true, true]);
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
      const r3 = waistFillet(q1, q2, 1, m - hh, m + hh, S * 1.1);
      if (r3) ring(r3);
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
      rect(0, yb - hh, W, yb + hh, [false, true, true, true]);
      // Diagonal: its outer edge ends exactly at the crossbar's top-left
      // corner, so the two flow into each other without a spur.
      const Sd = S * 0.92;
      const yt = yb - hh;
      let hw = Sd / 2;
      for (let i = 0; i < 3; i += 1) {
        const dx = (xs + hs - hw) - hw;
        hw = Sd / 2 / Math.cos(Math.atan2(dx, yt));
      }
      const slope = (xs + hs - 2 * hw) / yt;      // dx per dy of the edges
      ring([[xs + hs - 2 * hw, 0, true], [xs + hs, 0, true], [xs + hs - slope * yb, yb, false], [0, yb, false], [0, yt, false]]);
      return { w: W, pieces };
    }
    case '5': {
      // Very short, heavy digits: the bowl moves up a little so stem end,
      // aperture and lower terminal all keep their minimum size.
      const ext0 = S * 0.15;
      const gap0 = S * 0.45;
      const yTlim = H - Sh - S * 0.1;
      const bowlTop = Math.min(H * 0.4, Math.max(Sh + S * 0.3, yTlim - gap0 - ext0 - Sh));
      const f = fit((H - bowlTop) / 2);
      rect(0, 0, W * 0.96, Sh);
      const bot = A({ x0: 0, x1: W, y: H, dir: -1, f });
      const right = A({ x0: 0, x1: W, y: bowlTop, f, half: 'right' });
      ring(right.ring);
      // Aperture (gap between the stem's end and the lower terminal): about
      // one stroke, a little less on very short digits.
      const yTmax = H - Sh - S * 0.3;
      const r = CORNER * S;
      const wish = Math.max(bowlTop + Sh + right.ai * 0.5, bowlTop + right.ao + r + 1);
      let y5 = Math.min(wish, yTmax - S * 0.95);
      y5 = Math.max(y5, Math.min(bowlTop + Sh + S * 0.6, yTmax - S * 0.55));
      // The stem always reaches below the bowl's top stroke.
      y5 = Math.min(Math.max(y5, bowlTop + Sh + ext0), Math.max(bowlTop + Sh + ext0, yTlim - gap0));
      // As in SF, the counter is asymmetric: its left side meets the stem
      // higher up and runs straight down into it (no beak), the right side
      // stays a deep round curve.
      const below = Math.min(S * 0.35, (y5 - bowlTop - Sh) * 0.5);
      const innerHeight = Math.max(0.5, Math.min(right.ai, y5 - below - bowlTop - Sh));
      const left = A({ x0: 0, x1: W, y: bowlTop, f, half: 'left', innerHeight, minDepth: y5 - bowlTop + 1 });
      // The bowl's left half carries the stem's end; its horizontal cut is
      // the terminal with two round corners.
      ring(clipBelow(left.ring, y5));
      // The stem rectangle stops where the band takes over the left edge, so
      // none of its sharp corners can peek out next to a rounding.
      if (y5 - r - 0.5 >= bowlTop + left.ao) rect(0, Sh * 0.5, S, bowlTop + left.ao, plain);
      else rect(0, Sh * 0.5, S, y5, [false, false, true, true]);
      const yT = Math.max(y5 + gap0, Math.min(yTmax, Math.max(y5 + S * 0.95, Math.min(H - bot.depth - S * 0.3, H * 0.78))));
      rect(W - S, bowlTop + right.depth, W, H - bot.depth, plain);
      if (yT > H - bot.depth) {
        // Cut only the left half: a simple band, so the cut stays clean.
        ring(A({ x0: 0, x1: W, y: H, dir: -1, f, half: 'right' }).ring);
        ring(clipAbove(A({ x0: 0, x1: W, y: H, dir: -1, f, half: 'left' }).ring, yT));
      } else {
        ring(bot.ring);
        rect(0, yT, S, H - bot.depth, roundTop);
      }
      return { w: W, pieces };
    }
    case '6':
    case '9': {
      // 9 is the 6 turned upside down.
      if (ch === '9') map = (x, y) => [W - x, H - y];
      const bowlTop = H * 0.373;
      // The top arch keeps its natural round shape; the terminal is simply
      // the end of the arch, cut flat (with two round corners) – on tall
      // digits after a straight stretch, on short ones still in the curve.
      const term = Math.max(Sh * 0.6, Math.min(H * 0.29, bowlTop - S * 0.5));
      const ft = fit(bowlTop - S * 0.2);
      const top = A({ x0: 0, x1: W, y: 0, f: ft, half: 'left' });
      ring(top.ring);
      ring(clipBelow(A({ x0: 0, x1: W, y: 0, f: ft, half: 'right', minDepth: term + 1 }).ring, term));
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
      // The smaller upper bowl has slightly lighter strokes (as in SF), so
      // its counter stays an open, rounded slot even at heavy weights.
      const Su = S * 0.92;
      const ft = archFit(ht / 2, x1 - x0, Su, Sh);
      const t1 = A({ x0, x1, y: 0, f: ft, S: Su });
      const t2 = A({ x0, x1, y: ht, dir: -1, f: ft, S: Su });
      ring(t1.ring);
      ring(t2.ring);
      rect(x0, t1.depth, x0 + Su, ht - t2.depth, plain);
      rect(x1 - Su, t1.depth, x1, ht - t2.depth, plain);
      const yb = waist - hh;
      const fb = fit((H - yb) / 2);
      const b1 = A({ x0: 0, x1: W, y: yb, f: fb });
      const b2 = A({ x0: 0, x1: W, y: H, dir: -1, f: fb });
      ring(b1.ring);
      ring(b2.ring);
      rect(0, yb + b1.depth, S, H - b2.depth, plain);
      rect(W - S, yb + b1.depth, W, H - b2.depth, plain);
      for (const side of [1, -1]) {
        const r = waistFillet(t2, b1, side, yb, ht, S * 1.1);
        if (r) ring(r);
      }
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
  const corner = S * CORNER;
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

  // Light in the glass, like the iPhone's Liquid Glass digits: no drawn
  // outline – the body glows softly towards its edges (light caught by the
  // rounded glass), with smooth specular highlights on the edges facing the
  // light (top left) and a weaker reflex on the far side. Everything is
  // built from blurred copies of the outline, so all transitions are soft.
  const bevel = svg('filter', { id: `${id}-bevel`, x: 0, y: 0, filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' });
  const bevelBlur = svg('feGaussianBlur', { in: 'SourceAlpha', result: 'soft' });
  const offA = svg('feOffset', { in: 'soft', result: 'oa' });
  const offB = svg('feOffset', { in: 'soft', result: 'ob' });
  const glowBlur = svg('feGaussianBlur', { in: 'SourceAlpha', result: 'g' });
  const hiMix = svg('feComposite', { in: 'ha', in2: 'hb', operator: 'arithmetic', k2: 1, k3: 0.45, result: 'hi' });
  const edgeMix = svg('feComposite', { in: 'hi', in2: 'glow', operator: 'arithmetic', k2: 1, k3: 0.5, result: 'light' });
  const bevelFlood = svg('feFlood', { 'flood-color': '#fff', result: 'white' });
  bevel.append(
    bevelBlur, offA, offB,
    svg('feComposite', { in: 'SourceAlpha', in2: 'oa', operator: 'out', result: 'ha0' }),
    svg('feComposite', { in: 'SourceAlpha', in2: 'ob', operator: 'out', result: 'hb0' }),
    // Soften the highlight bands themselves (no hard line at the edge).
    svg('feGaussianBlur', { in: 'ha0', stdDeviation: 0.7, result: 'ha1' }),
    svg('feGaussianBlur', { in: 'hb0', stdDeviation: 0.7, result: 'hb1' }),
    svg('feComposite', { in: 'ha1', in2: 'SourceAlpha', operator: 'in', result: 'ha' }),
    svg('feComposite', { in: 'hb1', in2: 'SourceAlpha', operator: 'in', result: 'hb' }),
    hiMix,
    glowBlur,
    // Inner glow = A · (1 − blur(A)): strongest at the edge, fading inwards.
    svg('feComposite', { in: 'SourceAlpha', in2: 'g', operator: 'arithmetic', k1: -1, k2: 1, result: 'glow' }),
    edgeMix,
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
      const off = Math.max(1, S * 0.13);
      bevelBlur.setAttribute('stdDeviation', r2(Math.max(0.9, S * 0.16)));
      setAttrs(offA, { dx: r2(off * 0.8), dy: r2(off) });
      setAttrs(offB, { dx: r2(-off * 0.6), dy: r2(-off * 0.8) });
      glowBlur.setAttribute('stdDeviation', r2(Math.max(1.4, S * 0.27)));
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
        ? `url(#${id}-refract) brightness(1.14) saturate(1.15)`
        : `blur(${r2(Math.max(4, S * 0.5))}px) url(#${id}-refract) brightness(1.18) saturate(1.45)`;
      backdrop.style.backdropFilter = filter;
      backdrop.style.webkitBackdropFilter = filter;
      const strength = 0.45 + 0.55 * opacity;
      setAttrs(hiMix, { k2: r2((liquid ? 0.5 : 0.34) * strength), k3: r2((liquid ? 0.2 : 0.12) * strength) });
      setAttrs(edgeMix, { k2: 1, k3: r2((liquid ? 0.4 : 0.3) * strength) });
    }
    // Milky glass body (Apple's glass digits are clearly lighter than the
    // wallpaper); Transparenz makes it clearer.
    const tint = material === 'flat' ? opacity : material === 'frosted' ? 0.22 + 0.4 * opacity : 0.08 + 0.34 * opacity;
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
