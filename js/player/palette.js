// Picks the colours of a cover image for the music visuals.
//
// The image is shrunk to 40×40, every pixel is sorted into one of 36 hue
// buckets (weighted by how vivid it is), and the strongest buckets that are
// far enough apart become the palette. Grey covers get a calm neutral palette
// tinted by whatever little colour they have.

const SIZE = 40;

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h * 60, s, l];
}

function hueDistance(a, b) {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

/** @param {Uint8ClampedArray} data RGBA pixels */
export function paletteFromPixels(data) {
  const buckets = Array.from({ length: 36 }, () => ({ weight: 0, h: 0, hx: 0, hy: 0, s: 0, l: 0 }));
  let total = 0;
  let greyLight = 0;
  let greyCount = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const [h, s, l] = rgbToHsl(data[i], data[i + 1], data[i + 2]);
    total += 1;
    if (s < 0.18 || l < 0.08 || l > 0.94) {
      greyLight += l;
      greyCount += 1;
      continue;
    }
    // Vivid, mid-light pixels count most.
    const weight = s * (1 - Math.abs(l - 0.52) * 1.4);
    if (weight <= 0) continue;
    const bucket = buckets[Math.floor(h / 10) % 36];
    bucket.weight += weight;
    bucket.hx += Math.cos((h * Math.PI) / 180) * weight;
    bucket.hy += Math.sin((h * Math.PI) / 180) * weight;
    bucket.s += s * weight;
    bucket.l += l * weight;
  }
  if (!total) return null;
  // Merge each bucket with its neighbours so a hue split across two buckets
  // still counts as one colour.
  const scored = buckets.map((bucket, index) => {
    const prev = buckets[(index + 35) % 36];
    const next = buckets[(index + 1) % 36];
    return { index, score: bucket.weight + (prev.weight + next.weight) * 0.5, bucket };
  }).filter((entry) => entry.bucket.weight > 0)
    .sort((a, b) => b.score - a.score);

  const picked = [];
  for (const entry of scored) {
    const { bucket } = entry;
    const h = ((Math.atan2(bucket.hy, bucket.hx) * 180) / Math.PI + 360) % 360;
    if (picked.some((color) => hueDistance(color.h, h) < 28)) continue;
    if (picked.length && entry.score < picked[0].score * 0.12) break;
    picked.push({ h, s: bucket.s / bucket.weight, l: bucket.l / bucket.weight, score: entry.score });
    if (picked.length === 3) break;
  }

  const vividShare = scored.reduce((sum, entry) => sum + entry.bucket.weight, 0) / total;
  if (!picked.length || vividShare < 0.04) {
    // A grey or black-and-white cover: soft silver with a hint of its tint.
    const hue = picked[0]?.h ?? 220;
    const light = greyCount ? greyLight / greyCount : 0.5;
    return [
      { h: hue, s: 0.12, l: Math.min(0.82, Math.max(0.62, light + 0.2)) },
      { h: hue + 20, s: 0.18, l: 0.7 },
      { h: hue - 20, s: 0.1, l: 0.78 }
    ].map(normalise);
  }
  while (picked.length < 3) {
    const base = picked[picked.length - 1];
    picked.push({ h: base.h + (picked.length === 1 ? 32 : -32), s: base.s * 0.85, l: base.l });
  }
  return picked.map(normalise);
}

// Glow looks best bright and fairly saturated, whatever the cover's exact tone.
function normalise(color) {
  return {
    h: Math.round(((color.h % 360) + 360) % 360),
    s: Math.round(Math.min(0.92, Math.max(color.s < 0.2 ? color.s : 0.55, color.s)) * 100) / 100,
    l: Math.round(Math.min(0.74, Math.max(0.56, color.l)) * 100) / 100
  };
}

/**
 * @param {CanvasImageSource} image  ImageBitmap or loaded <img>
 * @param {(w:number,h:number)=>any} makeCanvas
 */
export function paletteFromImage(image, makeCanvas) {
  const canvas = makeCanvas(SIZE, SIZE);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  // Ignore letterbox bars (YouTube thumbnails are 4:3 with black bands).
  const w = image.width || image.naturalWidth || SIZE;
  const h = image.height || image.naturalHeight || SIZE;
  const crop = w / h > 1.2 ? 0 : 0.125;
  ctx.drawImage(image, 0, h * crop, w, h * (1 - crop * 2), 0, 0, SIZE, SIZE);
  return paletteFromPixels(ctx.getImageData(0, 0, SIZE, SIZE).data);
}

/** Works in the service worker (OffscreenCanvas) and in pages. */
export async function paletteFromBlob(blob) {
  const bitmap = await createImageBitmap(blob);
  try {
    const make = typeof OffscreenCanvas !== 'undefined'
      ? (w, h) => new OffscreenCanvas(w, h)
      : (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
    return paletteFromImage(bitmap, make);
  } finally {
    bitmap.close?.();
  }
}

export function samePalette(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  return a.every((color, i) => color.h === b[i].h && color.s === b[i].s && color.l === b[i].l);
}
