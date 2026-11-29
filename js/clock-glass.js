// The "iPhone" clock: big, variable-weight numerals in one of three materials.
//
//  · Liquid Glass – the wallpaper behind each digit is refracted at the glyph
//    edges (a displacement map computed from the digit shapes), lightly
//    blurred and brightened, with specular highlights along the rims.
//  · Frosted glass – the wallpaper is strongly blurred inside the digits,
//    with a soft white tint and a faint bevel.
//  · Flat – solid digits in the clock colour.
//
// The digits can be stretched vertically (like the tall clock on the iPhone
// lock screen) without changing their width. Everything is drawn from the
// bundled Inter variable font (weights 100–900).

const FONT_FAMILY = 'Inter';
const BASE_SIZE = 120;              // px at clock scale 1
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
 * Turns the digit shapes into a displacement map: inside a glyph, pixels near
 * the edge are pushed along the edge normal (R = x, G = y, 128 = no shift),
 * which bends the wallpaper like the rounded rim of a glass body.
 */
// A canvas can fail (no memory, blocked readback); then the clock simply
// shows plain frosted glass instead of breaking.
function displacementMap(...args) {
  try {
    return buildDisplacementMap(...args);
  } catch {
    return '';
  }
}

function buildDisplacementMap(text, font, width, height, baseline, stretch, depth) {
  const scale = 0.5; // half resolution is plenty for a smooth map
  const w = Math.max(2, Math.round(width * scale));
  const h = Math.max(2, Math.round(height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return '';
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.scale(scale, scale * stretch);
  ctx.filter = `blur(${Math.max(1, depth / stretch).toFixed(1)}px)`;
  ctx.fillStyle = '#fff';
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, width / 2, baseline / stretch);
  ctx.restore();
  let source;
  try {
    source = ctx.getImageData(0, 0, w, h).data;
  } catch {
    return '';
  }
  const out = ctx.createImageData(w, h);
  const o = out.data;
  const at = (x, y) => source[(Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))) * 4];
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const i = (y * w + x) * 4;
      const gx = (at(x + 1, y) - at(x - 1, y)) / 255;
      const gy = (at(x, y + 1) - at(x, y - 1)) / 255;
      // Strongest at the rim, flat in the middle of thick strokes.
      const k = 2.4;
      o[i] = Math.max(0, Math.min(255, 128 + gx * 127 * k));
      o[i + 1] = Math.max(0, Math.min(255, 128 + gy * 127 * k));
      o[i + 2] = 128;
      o[i + 3] = 255;
    }
  }
  ctx.putImageData(out, 0, 0);
  return canvas.toDataURL('image/png');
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

  const clip = svg('clipPath', { id: `${id}-clip`, clipPathUnits: 'userSpaceOnUse' });
  const clipText = svg('text', { 'text-anchor': 'middle' });
  clip.append(clipText);

  // Refraction for the backdrop (used through backdrop-filter: url(#…)).
  const refract = svg('filter', { id: `${id}-refract`, x: '0', y: '0', width: '100%', height: '100%', filterUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' });
  const mapImage = svg('feImage', { result: 'map', x: '0', y: '0', preserveAspectRatio: 'none' });
  const displace = svg('feDisplacementMap', { in: 'SourceGraphic', in2: 'map', scale: '0', xChannelSelector: 'R', yChannelSelector: 'G' });
  refract.append(mapImage, displace);

  // Rim light: specular highlights from a light at the top left, an inner
  // shadow at the lower edges and a thin bright edge.
  const bevel = svg('filter', { id: `${id}-bevel`, x: '-10%', y: '-10%', width: '120%', height: '120%', 'color-interpolation-filters': 'sRGB' });
  bevel.innerHTML = `
    <feGaussianBlur in="SourceAlpha" stdDeviation="3" result="soft"/>
    <feSpecularLighting in="soft" surfaceScale="5" specularConstant="1.1" specularExponent="28" lighting-color="#ffffff" result="spec">
      <feDistantLight azimuth="235" elevation="38"/>
    </feSpecularLighting>
    <feComposite in="spec" in2="SourceAlpha" operator="in" result="specIn"/>
    <feGaussianBlur in="SourceAlpha" stdDeviation="2.2" result="edgeBlur"/>
    <feOffset in="edgeBlur" dx="-2" dy="-3" result="edgeOff"/>
    <feComposite in="SourceAlpha" in2="edgeOff" operator="out" result="rimLow"/>
    <feFlood flood-color="#000" flood-opacity=".32" result="shadeColor"/>
    <feComposite in="shadeColor" in2="rimLow" operator="in" result="shade"/>
    <feOffset in="edgeBlur" dx="1.5" dy="2" result="edgeOff2"/>
    <feComposite in="SourceAlpha" in2="edgeOff2" operator="out" result="rimHigh"/>
    <feFlood flood-color="#fff" flood-opacity=".75" result="rimColor"/>
    <feComposite in="rimColor" in2="rimHigh" operator="in" result="rim"/>
    <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="shade"/><feMergeNode in="specIn"/><feMergeNode in="rim"/></feMerge>`;

  const fillGradient = svg('linearGradient', { id: `${id}-fill`, x1: '0', y1: '0', x2: '0', y2: '1' });
  fillGradient.innerHTML = '<stop offset="0" stop-color="#fff" stop-opacity=".30"/><stop offset=".55" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity=".16"/>';

  const shadowFilter = svg('filter', { id: `${id}-shadow`, x: '-10%', y: '-10%', width: '120%', height: '130%' });
  // A soft shadow under the glass – only outside the digits, so the glass
  // itself stays clear.
  shadowFilter.innerHTML = '<feGaussianBlur in="SourceAlpha" stdDeviation="6"/><feOffset dy="5" result="b"/><feFlood flood-color="#000" flood-opacity=".26"/><feComposite in2="b" operator="in" result="s"/><feComposite in="s" in2="SourceAlpha" operator="out"/>';

  defs.append(clip, refract, bevel, fillGradient, shadowFilter);
  const shadowText = svg('text', { 'text-anchor': 'middle', class: 'cg-shadow', filter: `url(#${id}-shadow)` });
  const faceText = svg('text', { 'text-anchor': 'middle', class: 'cg-face' });
  art.append(defs, shadowText, faceText);
  backdrop.style.clipPath = `url(#${id}-clip)`;
  time.append(backdrop, art);
  root.append(date, time);
  host.replaceChildren(root);

  let last = '';
  let lastMapKey = '';
  let mapReady = false;
  const measureCanvas = document.createElement('canvas');
  const measure = measureCanvas.getContext('2d');

  /**
   * @param {object} o
   * @param {string} o.time    e.g. "9:41"
   * @param {string} o.date    e.g. "Montag, 30. November"
   * @param {number} o.weight  100–900
   * @param {string} o.material liquid | frosted | flat
   * @param {number} o.opacity 0.15–1
   * @param {number} o.stretch 1–2.2 (vertical)
   * @param {string} o.color   clock colour (flat material, date)
   * @param {number} [o.scale] size factor (1 = 120 px digits)
   */
  function update(o) {
    const style = sanitizeClockStyle(o);
    const key = JSON.stringify([o.time, o.date, style, o.color, o.scale]);
    if (key === last) return;
    last = key;
    const size = Math.round(BASE_SIZE * Math.min(4, Math.max(0.4, Number(o.scale) || 1)));
    const font = `${style.weight} ${size}px ${FONT_FAMILY}, system-ui, sans-serif`;
    let width = size * 2.6;
    let ascent = size * 0.73;
    let descent = 0;
    if (measure) {
      measure.font = font;
      const m = measure.measureText(o.time || '0:00');
      width = Math.ceil(m.width + size * 0.12);
      ascent = m.actualBoundingBoxAscent || ascent;
      descent = m.actualBoundingBoxDescent || 0;
    }
    const pad = Math.round(size * 0.08);
    const glyphHeight = Math.ceil((ascent + descent) * style.stretch);
    const height = glyphHeight + pad * 2;
    const baseline = pad + ascent * style.stretch;

    root.dataset.material = style.material;
    root.style.setProperty('--cg-size', `${size}px`);
    root.style.setProperty('--cg-color', o.color || '#f4f4f7');
    root.style.setProperty('--cg-opacity', String(style.opacity));
    root.style.setProperty('--cg-weight', String(style.weight));
    date.textContent = o.date || '';
    time.style.width = `${width}px`;
    time.style.height = `${height}px`;
    art.setAttribute('width', String(width));
    art.setAttribute('height', String(height));
    art.setAttribute('viewBox', `0 0 ${width} ${height}`);

    for (const node of [clipText, shadowText, faceText]) {
      node.textContent = o.time || '';
      node.setAttribute('x', String(width / 2));
      node.setAttribute('y', String(baseline / style.stretch));
      node.setAttribute('transform', `scale(1 ${style.stretch})`);
      node.setAttribute('font-family', `${FONT_FAMILY}, system-ui, sans-serif`);
      node.setAttribute('font-size', String(size));
      node.setAttribute('font-weight', String(style.weight));
    }

    const material = style.material;
    if (material === 'flat') {
      faceText.setAttribute('fill', o.color || '#f4f4f7');
      faceText.setAttribute('fill-opacity', String(style.opacity));
      faceText.removeAttribute('filter');
      backdrop.hidden = true;
      return;
    }
    backdrop.hidden = false;
    faceText.setAttribute('fill', `url(#${id}-fill)`);
    faceText.removeAttribute('fill-opacity');
    faceText.setAttribute('filter', `url(#${id}-bevel)`);

    if (material === 'liquid') {
      const depth = Math.max(3, size * 0.06 * (style.weight / 600));
      const mapKey = JSON.stringify([o.time, font, width, height, style.stretch]);
      if (mapKey !== lastMapKey) {
        lastMapKey = mapKey;
        const url = displacementMap(o.time || '', font, width, height, baseline, style.stretch, depth);
        mapReady = !!url;
        if (url) mapImage.setAttribute('href', url);
      }
      mapImage.setAttribute('width', String(width));
      mapImage.setAttribute('height', String(height));
      refract.setAttribute('width', String(width));
      refract.setAttribute('height', String(height));
      displace.setAttribute('scale', String(Math.round(size * 0.22 * Math.min(1.25, 0.75 + style.weight / 1600))));
      backdrop.style.backdropFilter = mapReady
        ? `url(#${id}-refract) blur(1.2px) saturate(1.7) brightness(1.18)`
        : 'blur(10px) saturate(1.6) brightness(1.2)';
    } else {
      backdrop.style.backdropFilter = 'blur(16px) saturate(1.4) brightness(1.22)';
    }
    backdrop.style.webkitBackdropFilter = backdrop.style.backdropFilter;
  }

  return {
    element: root,
    update,
    refresh() { last = ''; lastMapKey = ''; },
    destroy() { root.remove(); }
  };
}
