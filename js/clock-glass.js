// The "iPhone" clock: tall lock-screen numerals in one of three materials.
//
// The digits are not a font that gets scaled. Each one is built from a
// centre line (straight strokes and arcs) drawn with one constant stroke
// width – like the iPhone's adjustable clock. Making the clock taller only
// lengthens the straight parts: arcs keep their shape, strokes keep their
// thickness and the colon stays two round dots that simply move apart.
//
// Materials
//  · Liquid Glass – clear glass. The wallpaper is refracted through a
//    rounded rim (displacement map from a true distance field of the digit
//    shapes), with thin specular edges and a faint inner shade.
//  · Frosted glass – the tinted variant: blurred, brightened wallpaper with a
//    soft white tint, light refraction and the same rim light.
//  · Flat – solid digits in the clock colour.

const BASE_SIZE = 120;          // px at clock scale 1
const GLYPH_RATIO = 0.73;       // digit height at stretch 1, relative to the size
const ASPECT = 1.55;            // height : width of a digit at stretch 1
const SVG_NS = 'http://www.w3.org/2000/svg';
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
    stretch: Math.round(num(raw.stretch, CLOCK_STYLE_DEFAULTS.stretch, 1, 2.2) * 100) / 100
  };
}

// ---------------------------------------------------------------------------
// Glyph geometry
// ---------------------------------------------------------------------------

const r2 = (n) => Math.round(n * 100) / 100;

/** Small SVG path builder; `map` transforms points (used to turn 6 into 9). */
function pathBuilder(map = (x, y) => [x, y]) {
  const out = [];
  const pt = (x, y) => map(x, y).map(r2).join(' ');
  return {
    M(x, y) { out.push(`M${pt(x, y)}`); return this; },
    L(x, y) { out.push(`L${pt(x, y)}`); return this; },
    A(rx, ry, sweep, x, y) { out.push(`A${r2(rx)} ${r2(Math.max(0.01, ry))} 0 0 ${sweep} ${pt(x, y)}`); return this; },
    C(x1, y1, x2, y2, x, y) { out.push(`C${pt(x1, y1)} ${pt(x2, y2)} ${pt(x, y)}`); return this; },
    Z() { out.push('Z'); return this; },
    toString() { return out.join(''); }
  };
}

/**
 * Centre-line path of one character.
 * @returns {{w:number, d?:string, dots?:Array<{cx:number, cy:number, r:number}>}}
 */
function glyph(ch, W, H, S) {
  const xl = S / 2;
  const xr = W - S / 2;
  const r = (W - S) / 2;
  const yT = S / 2;
  const yB = H - S / 2;
  const ry = (span) => Math.max(0.5, Math.min(r, span / 2));
  const p = pathBuilder();

  if (ch === ':') {
    const rc = Math.max(S * 0.6, W * 0.07);
    return { w: rc * 2, dots: [{ cx: rc, cy: H * 0.29, r: rc }, { cx: rc, cy: H * 0.71, r: rc }] };
  }
  if (ch === '0') {
    const a = ry(yB - yT);
    p.M(xl, yT + a).A(r, a, 1, xr, yT + a).L(xr, yB - a).A(r, a, 1, xl, yB - a).Z();
    return { w: W, d: String(p) };
  }
  if (ch === '1') {
    const w = Math.max(S * 2.3, W * 0.62);
    const xs = w - S / 2;
    p.M(xs, -S).L(xs, H + S).M(xs, S * 0.45).L(S * 0.5, S * 0.45 + H * 0.1);
    return { w, d: String(p) };
  }
  if (ch === '2') {
    const a = Math.min(r, H * 0.2);
    const yc = yT + a;
    const yd = yc + Math.max(S * 0.2, H * 0.1);
    p.M(xl, yc + Math.min(S * 0.25, H * 0.03)).L(xl, yc).A(r, a, 1, xr, yc).L(xr, yd)
      .C(xr, yd + (yB - yd) * 0.38, xl, yB - (yB - yd) * 0.42, xl, yB)
      .M(-S, yB).L(W + S, yB);
    return { w: W, d: String(p) };
  }
  if (ch === '3') {
    const m = H * 0.47;
    const aT = ry(m - yT);
    const yc1 = yT + aT;
    const rx2 = r * 0.86;
    const ry2 = Math.max(0.5, Math.min(rx2, m - yc1));
    const aB = ry(yB - m);
    const yc2 = yB - aB;
    const ry3 = Math.max(0.5, Math.min(rx2, yc2 - m));
    p.M(xl, yc1 + Math.min(S * 0.2, H * 0.02)).L(xl, yc1).A(r, aT, 1, xr, yc1).L(xr, m - ry2).A(rx2, ry2, 1, xr - rx2, m).L(W * 0.34, m)
      .M(W * 0.34, m).L(xr - rx2, m).A(rx2, ry3, 1, xr, m + ry3).L(xr, yc2).A(r, aB, 1, xl, yc2).L(xl, yc2 - Math.min(S * 0.2, H * 0.02));
    return { w: W, d: String(p) };
  }
  if (ch === '4') {
    const xs = Math.min(W * 0.7, W - S / 2);
    const yBar = H * 0.7;
    p.M(xs, -S).L(xs, H + S).M(xs, S * 0.2).L(S * 0.5, yBar).M(-S, yBar).L(W + S, yBar);
    return { w: W, d: String(p) };
  }
  if (ch === '5') {
    const bowl = H * 0.38 + S / 2;
    const a = ry(yB - bowl);
    p.M(W + S, yT).L(xl, yT).L(xl, bowl + a).A(r, a, 1, xr, bowl + a).L(xr, yB - a).A(r, a, 1, xl, yB - a)
      .L(xl, yB - a - Math.min(S * 0.2, H * 0.02));
    return { w: W, d: String(p) };
  }
  if (ch === '6' || ch === '9') {
    // 9 is the 6 turned upside down.
    const q = ch === '9' ? pathBuilder((x, y) => [W - x, H - y]) : p;
    const bowl = H * 0.374 + S / 2;
    const aTop = Math.max(0.5, Math.min(r, H * 0.29 - yT - S * 0.15));
    const ycT = yT + aTop;
    const term = Math.max(H * 0.29, ycT + S * 0.15);
    const a = ry(yB - bowl);
    q.M(xr, term).L(xr, ycT).A(r, aTop, 0, xl, ycT).L(xl, yB - a).A(r, a, 0, xr, yB - a).L(xr, bowl + a).A(r, a, 0, xl, bowl + a);
    return { w: W, d: String(q) };
  }
  if (ch === '7') {
    p.M(-S, yT).L(xr, yT).L(W * 0.27, H + S * 2);
    return { w: W, d: String(p) };
  }
  if (ch === '8') {
    const waist = H * 0.465;
    const ins = W * 0.045;
    const a1 = Math.max(0.5, Math.min(r - ins, (waist - yT) / 2));
    const a2 = ry(yB - waist);
    p.M(xl + ins, yT + a1).A(r - ins, a1, 1, xr - ins, yT + a1).L(xr - ins, waist - a1).A(r - ins, a1, 1, xl + ins, waist - a1).Z()
      .M(xl, waist + a2).A(r, a2, 1, xr, waist + a2).L(xr, yB - a2).A(r, a2, 1, xl, yB - a2).Z();
    return { w: W, d: String(p) };
  }
  return null;
}

/**
 * Lays out a time string. All numbers in px.
 * @returns {{width:number, height:number, pad:number, H:number, S:number, glyphs:Array}}
 */
export function layoutClock(text, { size = BASE_SIZE, stretch = 1, weight = 600 } = {}) {
  const H1 = size * GLYPH_RATIO;
  const H = H1 * stretch;
  const w = (weight - 100) / 800;
  const W = (H1 / ASPECT) * (0.94 + w * 0.12);
  const S = W * (0.07 + w * 0.33);
  const pad = Math.ceil(Math.max(S * 0.9, size * 0.08));
  const glyphs = [];
  let x = 0;
  let previous = null;
  for (const ch of String(text || '')) {
    const g = glyph(ch, W, H, S);
    if (!g) continue;
    if (previous) x += previous === ':' || ch === ':' ? W * 0.135 : W * 0.1;
    glyphs.push({ ch, x, ...g });
    x += g.w;
    previous = ch;
  }
  return { width: Math.ceil(x + pad * 2), height: Math.ceil(H + pad * 2), pad, H, S, W, glyphs };
}

/** SVG markup of the shape (strokes + dots), used for the face, shadow and mask. */
function shapeMarkup(layout, prefix, paint) {
  const { pad, H, S } = layout;
  let defs = '';
  let body = '';
  layout.glyphs.forEach((g, index) => {
    const tx = r2(pad + g.x);
    if (g.d) {
      defs += `<clipPath id="${prefix}${index}"><rect x="0" y="0" width="${r2(g.w)}" height="${r2(H)}"/></clipPath>`;
      body += `<g transform="translate(${tx} ${pad})" clip-path="url(#${prefix}${index})"><path d="${g.d}" fill="none" stroke="${paint}" stroke-width="${r2(S)}" stroke-linejoin="miter" stroke-miterlimit="10"/></g>`;
    }
    (g.dots || []).forEach((dot) => {
      body += `<circle cx="${r2(pad + g.x + dot.cx)}" cy="${r2(pad + dot.cy)}" r="${r2(dot.r)}" fill="${paint}"/>`;
    });
  });
  return { defs, body };
}

// ---------------------------------------------------------------------------
// Glass maps: distance field → refraction map + rim light
// ---------------------------------------------------------------------------

const INF = 1e20;

/** Felzenszwalb & Huttenlocher 1-D squared distance transform. */
function edt1d(f, n, d, v, z) {
  let k = 0;
  v[0] = 0;
  z[0] = -INF;
  z[1] = INF;
  for (let q = 1; q < n; q += 1) {
    let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    while (s <= z[k]) {
      k -= 1;
      s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    }
    k += 1;
    v[k] = q;
    z[k] = s;
    z[k + 1] = INF;
  }
  k = 0;
  for (let q = 0; q < n; q += 1) {
    while (z[k + 1] < q) k += 1;
    d[q] = (q - v[k]) * (q - v[k]) + f[v[k]];
  }
}

/** Distance (px) from every inside pixel to the nearest outside pixel. */
function distanceField(alpha, w, h) {
  const grid = new Float64Array(w * h);
  for (let i = 0; i < w * h; i += 1) grid[i] = alpha[i] > 127 ? INF : 0;
  const n = Math.max(w, h);
  const f = new Float64Array(n);
  const d = new Float64Array(n);
  const v = new Int32Array(n);
  const z = new Float64Array(n + 1);
  for (let x = 0; x < w; x += 1) {
    for (let y = 0; y < h; y += 1) f[y] = grid[y * w + x];
    edt1d(f, h, d, v, z);
    for (let y = 0; y < h; y += 1) grid[y * w + x] = d[y];
  }
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) f[x] = grid[y * w + x];
    edt1d(f, w, d, v, z);
    for (let x = 0; x < w; x += 1) grid[y * w + x] = d[x];
  }
  const out = new Float32Array(w * h);
  for (let i = 0; i < w * h; i += 1) {
    // Sub-pixel edge from the antialiased coverage.
    out[i] = grid[i] > 0 ? Math.sqrt(grid[i]) - 0.5 + alpha[i] / 255 * 0.5 : alpha[i] / 255 * 0.5;
  }
  return out;
}

function blur3(src, w, h, passes = 2) {
  let a = src;
  let b = new Float32Array(w * h);
  for (let p = 0; p < passes; p += 1) {
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const i = y * w + x;
        b[i] = (a[i] * 2 + (x > 0 ? a[i - 1] : a[i]) + (x < w - 1 ? a[i + 1] : a[i])) / 4;
      }
    }
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const i = y * w + x;
        a[i] = (b[i] * 2 + (y > 0 ? b[i - w] : b[i]) + (y < h - 1 ? b[i + w] : b[i])) / 4;
      }
    }
  }
  return a;
}

/**
 * Builds the refraction map and the rim-light image for a layout.
 * Returns '' strings when the canvas is unavailable (then the clock falls
 * back to plain frosted glass).
 */
function glassMaps(layout, k, rimStrength) {
  try {
    if (typeof Path2D === 'undefined') return null;
    const w = Math.max(2, Math.round(layout.width * k));
    const h = Math.max(2, Math.round(layout.height * k));
    // The distance field is computed at twice the resolution and averaged
    // down; otherwise shallow edges come out in 1-px steps (fine stripes).
    const ss = w * h <= 900000 ? 2 : 1;
    const W2 = w * ss;
    const H2 = h * ss;
    const canvas = document.createElement('canvas');
    canvas.width = W2;
    canvas.height = H2;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    const { pad, H, S } = layout;
    ctx.scale(k * ss, k * ss);
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = S;
    ctx.lineJoin = 'miter';
    ctx.miterLimit = 10;
    for (const g of layout.glyphs) {
      if (g.d) {
        ctx.save();
        ctx.translate(pad + g.x, pad);
        ctx.beginPath();
        ctx.rect(0, 0, g.w, H);
        ctx.clip();
        ctx.stroke(new Path2D(g.d));
        ctx.restore();
      }
      for (const dot of g.dots || []) {
        ctx.beginPath();
        ctx.arc(pad + g.x + dot.cx, pad + dot.cy, dot.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const pixels = ctx.getImageData(0, 0, W2, H2).data;
    const alphaHi = new Uint8ClampedArray(W2 * H2);
    for (let i = 0; i < W2 * H2; i += 1) alphaHi[i] = pixels[i * 4 + 3];
    const fieldHi = distanceField(alphaHi, W2, H2);
    const alpha = new Uint8ClampedArray(w * h);
    let field = new Float32Array(w * h);
    const n = ss * ss;
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        let a = 0;
        let f = 0;
        for (let dy = 0; dy < ss; dy += 1) {
          for (let dx = 0; dx < ss; dx += 1) {
            const i = (y * ss + dy) * W2 + x * ss + dx;
            a += alphaHi[i];
            f += fieldHi[i];
          }
        }
        alpha[y * w + x] = a / n;
        field[y * w + x] = f / n / ss;
      }
    }
    field = blur3(field, w, h, 2);
    canvas.width = w;
    canvas.height = h;

    const bezel = Math.max(2, S * k * 0.46);   // width of the rounded rim
    const edgeW = Math.max(0.9, k * 0.85);     // thin specular edge
    const light = [-0.42, -0.91];               // towards the light: top, a bit left
    const map = ctx.createImageData(w, h);
    const rim = ctx.createImageData(w, h);
    const m = map.data;
    const o = rim.data;
    const at = (x, y) => field[Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))];
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const i = y * w + x;
        const j = i * 4;
        m[j + 2] = 128;
        m[j + 3] = 255;
        const e = field[i];
        if (alpha[i] < 4 || e <= 0) {
          m[j] = 128;
          m[j + 1] = 128;
          continue;
        }
        // Sobel-style gradient over ±2 px: smooth normals without streaks.
        let gx = (at(x + 2, y) - at(x - 2, y)) * 2 + (at(x + 2, y - 1) - at(x - 2, y - 1)) + (at(x + 2, y + 1) - at(x - 2, y + 1));
        let gy = (at(x, y + 2) - at(x, y - 2)) * 2 + (at(x - 1, y + 2) - at(x - 1, y - 2)) + (at(x + 1, y + 2) - at(x + 1, y - 2));
        const len = Math.hypot(gx, gy);
        if (len > 1e-4) { gx /= len; gy /= len; } else { gx = 0; gy = 0; }
        // Convex squircle rim: slope → how far the view ray bends.
        const t = Math.min(1, e / bezel);
        const u = 1 - t;
        const slope = t >= 1 ? 0 : (u * u * u) / Math.pow(Math.max(1e-4, 1 - u * u * u * u), 0.75) * 0.55;
        const bend = slope / Math.sqrt(1 + slope * slope);
        m[j] = Math.round(128 + 127 * bend * gx);
        m[j + 1] = Math.round(128 + 127 * bend * gy);

        // Rim light. Outward normal = −gradient.
        const facing = -(gx * light[0] + gy * light[1]);
        const cover = alpha[i] / 255;
        const edge = Math.max(0, 1 - e / edgeW) * cover;
        const band = t < 1 ? u * u : 0;
        let white = edge * (0.32 + 0.6 * Math.max(0, facing) + 0.22 * Math.max(0, -facing))
          + band * 0.34 * Math.pow(Math.max(0, facing), 3)
          + band * band * 0.12 * Math.pow(Math.max(0, -facing), 2);
        let black = band * (1 - edge) * 0.2 * Math.pow(Math.max(0, -facing), 1.6);
        white = Math.min(1, white * rimStrength);
        black = Math.min(1, black * rimStrength);
        const a = white + black * (1 - white);
        o[j] = o[j + 1] = o[j + 2] = a > 0 ? Math.round(255 * white / a) : 0;
        o[j + 3] = Math.round(a * 255);
      }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.putImageData(map, 0, 0);
    const mapUrl = canvas.toDataURL('image/png');
    ctx.putImageData(rim, 0, 0);
    const rimUrl = canvas.toDataURL('image/png');
    return { map: mapUrl, rim: rimUrl };
  } catch {
    return null;
  }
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

  // Refraction for the backdrop (used through backdrop-filter: url(#…)).
  const refract = svg('filter', { id: `${id}-refract`, x: '0', y: '0', width: '100%', height: '100%', filterUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' });
  const mapImage = svg('feImage', { result: 'map', x: '0', y: '0', preserveAspectRatio: 'none' });
  const displace = svg('feDisplacementMap', { in: 'SourceGraphic', in2: 'map', scale: '0', xChannelSelector: 'R', yChannelSelector: 'G' });
  refract.append(mapImage, displace);

  // A soft shadow under the glass – only outside the digits.
  const shadowFilter = svg('filter', { id: `${id}-shadow`, x: '-20%', y: '-20%', width: '140%', height: '150%' });
  shadowFilter.innerHTML = '<feGaussianBlur in="SourceAlpha" stdDeviation="5"/><feOffset dy="4" result="b"/><feFlood flood-color="#000"/><feComposite in2="b" operator="in" result="s"/><feComposite in="s" in2="SourceAlpha" operator="out"/>';

  const clips = svg('g');
  defs.append(refract, shadowFilter, clips);
  const shadow = svg('g', { class: 'cg-shadow', filter: `url(#${id}-shadow)` });
  const face = svg('g', { class: 'cg-face' });
  const rimImage = svg('image', { class: 'cg-rim', x: '0', y: '0', preserveAspectRatio: 'none' });
  art.append(defs, shadow, face, rimImage);
  time.append(backdrop, art);
  root.append(date, time);
  host.replaceChildren(root);

  let last = '';
  let lastShape = '';
  let lastMaps = '';
  let mapsReady = false;
  let mapTimer = 0;

  function applyBackdrop(material, S) {
    if (material === 'flat') {
      backdrop.hidden = true;
      return;
    }
    backdrop.hidden = false;
    const strength = material === 'liquid' ? 1 : 0.45;
    displace.setAttribute('scale', String(Math.round(S * 1.15 * strength)));
    let filter;
    if (material === 'liquid') {
      filter = mapsReady ? `url(#${id}-refract) brightness(1.07) saturate(1.05)` : 'blur(6px) saturate(1.5) brightness(1.18)';
    } else {
      filter = mapsReady ? `blur(7px) url(#${id}-refract) saturate(1.5) brightness(1.16)` : 'blur(9px) saturate(1.5) brightness(1.18)';
    }
    backdrop.style.backdropFilter = filter;
    backdrop.style.webkitBackdropFilter = filter;
  }

  function buildMaps(layout, material, opacity) {
    const k = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
    const rimStrength = (material === 'liquid' ? 1 : 0.75) * (0.45 + 0.55 * opacity);
    const maps = glassMaps(layout, k, rimStrength);
    mapsReady = !!maps;
    if (maps) {
      mapImage.setAttribute('href', maps.map);
      rimImage.setAttribute('href', maps.rim);
      rimImage.hidden = false;
    } else {
      rimImage.removeAttribute('href');
    }
    applyBackdrop(material, layout.S);
  }

  /**
   * @param {object} o
   * @param {string} o.time    e.g. "9:41"
   * @param {string} o.date    e.g. "Mo. 30. Nov."
   * @param {number} o.weight  100–900
   * @param {string} o.material liquid | frosted | flat
   * @param {number} o.opacity 0.15–1
   * @param {number} o.stretch 1–2.2 (taller digits, same width)
   * @param {string} o.color   clock colour (flat material, date)
   * @param {number} [o.scale] size factor (1 = 120 px)
   */
  function update(o) {
    const style = sanitizeClockStyle(o);
    const key = JSON.stringify([o.time, o.date, style, o.color, o.scale]);
    if (key === last) return;
    last = key;
    const size = Math.round(BASE_SIZE * Math.min(4, Math.max(0.4, Number(o.scale) || 1)));
    const layout = layoutClock(o.time || '', { size, stretch: style.stretch, weight: style.weight });
    const { width, height, S } = layout;
    const material = style.material;
    const color = o.color || '#f4f4f7';

    root.dataset.material = material;
    root.style.setProperty('--cg-size', `${size}px`);
    root.style.setProperty('--cg-color', color);
    root.style.setProperty('--cg-opacity', String(style.opacity));
    root.style.setProperty('--cg-weight', String(style.weight));
    root.style.setProperty('--cg-pad', `${layout.pad}px`);
    date.textContent = o.date || '';
    time.style.width = `${width}px`;
    time.style.height = `${height}px`;
    art.setAttribute('width', String(width));
    art.setAttribute('height', String(height));
    art.setAttribute('viewBox', `0 0 ${width} ${height}`);
    for (const node of [mapImage, rimImage, refract]) {
      node.setAttribute('width', String(width));
      node.setAttribute('height', String(height));
    }

    const shapeKey = JSON.stringify([o.time, size, style.stretch, style.weight]);
    if (shapeKey !== lastShape) {
      lastShape = shapeKey;
      const solid = shapeMarkup(layout, `${id}-c`, '#000');
      clips.innerHTML = solid.defs;
      shadow.innerHTML = solid.body;
      face.innerHTML = shapeMarkup(layout, `${id}-c`, 'currentColor').body;
      // The backdrop shows the wallpaper only inside the digits.
      const mask = shapeMarkup(layout, 'm', '#fff');
      const url = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs>${mask.defs}</defs>${mask.body}</svg>`)}")`;
      backdrop.style.maskImage = url;
      backdrop.style.webkitMaskImage = url;
      backdrop.style.maskSize = '100% 100%';
      backdrop.style.webkitMaskSize = '100% 100%';
    }

    // Face tint per material.
    const tint = material === 'flat' ? style.opacity : material === 'frosted' ? 0.14 + 0.3 * style.opacity : 0.015 + 0.05 * style.opacity;
    face.style.color = material === 'flat' ? color : '#ffffff';
    face.style.opacity = String(tint);
    shadow.style.opacity = String(material === 'flat' ? 0.26 : material === 'frosted' ? 0.16 : 0.1);

    if (material === 'flat') {
      clearTimeout(mapTimer);
      rimImage.hidden = true;
      backdrop.hidden = true;
      return;
    }
    rimImage.hidden = !mapsReady;
    applyBackdrop(material, S);
    // The maps take a moment to compute; while the clock is being dragged
    // or stretched they follow shortly after the outline.
    const mapsKey = JSON.stringify([shapeKey, material, style.opacity, window.devicePixelRatio || 1]);
    if (mapsKey !== lastMaps) {
      clearTimeout(mapTimer);
      const run = () => { lastMaps = mapsKey; buildMaps(layout, material, style.opacity); };
      if (!lastMaps || o.immediate) run();
      else mapTimer = setTimeout(run, 90);
    }
  }

  return {
    element: root,
    update,
    refresh() { last = ''; lastShape = ''; lastMaps = ''; },
    destroy() { clearTimeout(mapTimer); root.remove(); }
  };
}
