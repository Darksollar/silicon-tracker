import type { Camera } from './renderer';

// NASA Earth Observatory, Black Marble 2016 (0.1° equirectangular composite).
// https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/
let pixels: Uint32Array | undefined;
let loading: Promise<void> | undefined;

export function loadNightEarth() {
  return loading ??= (async () => {
    const image = new Image();
    image.src = '/media/black-marble-2016.jpg';
    await image.decode();
    const source = document.createElement('canvas');
    source.width = 3600;
    source.height = 1800;
    const ctx = source.getContext('2d')!;
    ctx.drawImage(image, 0, 0);
    const { data } = ctx.getImageData(0, 0, 3600, 1800);
    // Raise the warm city lights above the blue basemap before downsampling.
    for (let i = 0; i < data.length; i += 4) {
      const light = Math.max(0, data[i] - 55);
      data[i] += light * 1.6;
      data[i + 1] += light * .85;
    }
    pixels = new Uint32Array(data.buffer);
  })();
}

let cachedKey = '';
let surface: HTMLCanvasElement | undefined;
let buffer: ImageData | undefined;

// Invert the orthographic projection only for the visible rectangle. Reuse
// the result on hover, and cap sampling while the camera is moving.
export function nightEarth(ctx: CanvasRenderingContext2D, camera: Camera, cx: number, cy: number,
  radius: number, width: number, height: number, moving: boolean) {
  if (!pixels) return;
  const left = Math.max(0, cx - radius);
  const top = Math.max(0, cy - radius);
  const w = Math.min(width, cx + radius) - left;
  const h = Math.min(height, cy + radius) - top;
  const density = Math.min(ctx.getTransform().a, (moving ? 320 : 1200) / Math.max(w, h));
  const key = [camera.center, radius, cx, cy, width, height, density].join('/');
  surface ??= document.createElement('canvas');
  if (key !== cachedKey) {
    const cols = Math.ceil(w * density);
    const rows = Math.ceil(h * density);
    const layer = surface.getContext('2d')!;
    if (!buffer || buffer.width !== cols || buffer.height !== rows) {
      surface.width = cols;
      surface.height = rows;
      buffer = layer.createImageData(cols, rows);
    }
    const data = buffer;
    const out = new Uint32Array(data.data.buffer);
    const [lon, lat] = camera.center;
    const sin = Math.sin(lat * Math.PI / 180);
    const cos = Math.cos(lat * Math.PI / 180);
    const units = 1800 / Math.PI;
    for (let j = 0; j < rows; j++) {
      const y = (cy - top - (j + .5) * h / rows) / radius;
      for (let i = 0; i < cols; i++) {
        const x = (left - cx + (i + .5) * w / cols) / radius;
        const z = Math.sqrt(1 - x * x - y * y);
        if (Number.isNaN(z)) { out[j * cols + i] = 0; continue; }
        const u = Math.floor(5400 + lon * 10 + units * Math.atan2(x, cos * z - sin * y)) % 3600;
        const v = Math.min(1799, Math.floor(900 - units * Math.asin(sin * z + cos * y)));
        out[j * cols + i] = pixels[v * 3600 + u];
      }
    }
    layer.putImageData(data, 0, 0);
    cachedKey = key;
  }
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.drawImage(surface, left, top, w, h);
  ctx.restore();
}
