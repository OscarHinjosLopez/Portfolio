/** Relieve sintético. Todas las coordenadas del mundo se expresan en unidades de 4 km. */
export type Point = { x: number; z: number; h: number };
export type View = { yaw: number; width: number; height: number; dusk: boolean };

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
function hash(x: number, z: number) {
  let n = Math.imul(x, 374761393) + Math.imul(z, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function noise(x: number, z: number) {
  const xi = Math.floor(x),
    zi = Math.floor(z);
  const a = smooth(x - xi),
    b = smooth(z - zi);
  return lerp(
    lerp(hash(xi, zi), hash(xi + 1, zi), a),
    lerp(hash(xi, zi + 1), hash(xi + 1, zi + 1), a),
    b,
  );
}

export function elevation(x: number, z: number) {
  const u = x + 0.135 * (noise(4 * x, 4 * z) - 0.5);
  const v = z + 0.14 * (noise(3 * x + 12, 3 * z) - 0.5);
  const peak = (cx: number, cz: number, width: number, top: number) =>
    top - Math.hypot(u - cx, (v - cz) * 1.12) / width;
  const mass = Math.max(
    0,
    peak(0.18, -0.08, 1.04, 0.93),
    peak(-0.55, -0.26, 0.98, 0.69),
    peak(0.79, -0.33, 1.04, 0.66),
    peak(-1.25, -0.2, 1.3, 0.54),
    peak(1.46, 0.04, 1.2, 0.56),
    peak(-0.91, 0.73, 1.2, 0.35),
    peak(0.92, 0.8, 1.05, 0.44),
  );
  let f = 2.8,
    amplitude = 0.16,
    detail = 0;
  let a = u,
    b = v;
  for (let octave = 0; octave < 7; octave++) {
    const ridge = 1 - Math.abs(2 * noise(a * f + 7, b * f - 3) - 1);
    detail += (ridge * ridge - 0.38) * amplitude;
    const nx = a * 0.8 + b * 0.6;
    b = -a * 0.6 + b * 0.8;
    a = nx;
    f *= 2.05;
    amplitude *= 0.55;
  }
  return Math.max(0.028, mass * 0.94 + detail + 0.082);
}

const size = 960;
const extent = 4.8;
const unit = extent / (size - 1);

export function makeTerrain() {
  const heights = new Float32Array(size * size);
  const light = new Float32Array(heights.length);
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      heights[j * size + i] = elevation(i * unit - extent / 2, j * unit - extent / 2);
    }
  for (let k = size + 1; k < heights.length - size - 1; k++) {
    const dx = (heights[k + 1] - heights[k - 1]) / (2 * unit);
    const dz = (heights[k + size] - heights[k - size]) / (2 * unit);
    light[k] = clamp((0.58 + dx * 0.79 - dz * 0.16) / Math.sqrt(1 + dx * dx + dz * dz));
  }
  return { heights, light };
}
export type Terrain = ReturnType<typeof makeTerrain>;
export const span = (width: number, height: number) =>
  Math.min(3.55, Math.max(2.05, (1.45 * width) / height));
export function project(p: Point, view: View) {
  const { width, height, yaw } = view;
  const c = Math.cos(yaw),
    s = Math.sin(yaw);
  return {
    x: width * (0.5 + (p.x * c + p.z * s) / span(width, height)),
    y: height * (0.66 + (-p.x * s + p.z * c) * 0.32 - p.h * 0.44),
  };
}

// Vóxeles de delante hacia atrás. Cada columna recuerda el horizonte ya cubierto.
// Girar la cámara o cambiar la luz no requiere generar de nuevo el relieve.
export function paint(pixels: Uint8ClampedArray, terrain: Terrain, view: View) {
  const { width: w, height: h, yaw, dusk } = view;
  const { heights, light } = terrain;
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    range = span(w, h);
  const step = 3.1 / Math.max(520, h * 1.6);
  for (let col = 0; col < w; col++) {
    let edge = h;
    const across = (col / w - 0.5) * range;
    for (let depth = 1.77; depth >= -1.22; depth -= step) {
      const x = (across * c - depth * s + extent / 2) / unit;
      const z = (across * s + depth * c + extent / 2) / unit;
      if (x < 1 || z < 1 || x >= size - 2 || z >= size - 2) continue;
      const i = Math.floor(x),
        j = Math.floor(z),
        k = j * size + i;
      const a = x - i,
        b = z - j;
      const y = lerp(
        lerp(heights[k], heights[k + 1], a),
        lerp(heights[k + size], heights[k + size + 1], a),
        b,
      );
      const screen = Math.max(0, Math.floor(h * (0.66 + depth * 0.32 - y * 0.44)));
      if (screen >= edge) continue;
      const sun = lerp(
        lerp(light[k], light[k + 1], a),
        lerp(light[k + size], light[k + size + 1], a),
        b,
      );
      const snow = smooth(clamp((y - 0.51 + 0.11 * sun + 0.04 * noise(x * 0.12, z * 0.12)) * 8));
      const haze = clamp((-depth - 0.36) * 1.13) * 0.81;
      const rock = clamp(y * 1.8);
      let r = lerp(15 + rock * 28 + sun * (dusk ? 155 : 108), 105 + sun * 171, snow);
      let g = lerp(44 + rock * 18 + sun * (dusk ? 77 : 98), 140 + sun * (dusk ? 86 : 135), snow);
      let blue = lerp(50 + rock * 31 + sun * (dusk ? 40 : 76), 182 + sun * (dusk ? 11 : 97), snow);
      r = lerp(r, dusk ? 255 : 174, haze);
      g = lerp(g, dusk ? 184 : 210, haze);
      blue = lerp(blue, dusk ? 140 : 228, haze);
      for (let row = screen; row < edge; row++) {
        const pos = (row * w + col) * 4;
        pixels[pos] = r;
        pixels[pos + 1] = g;
        pixels[pos + 2] = blue;
        pixels[pos + 3] = 255;
      }
      edge = screen;
    }
    for (let row = 0; row < edge; row++) {
      const pos = (row * w + col) * 4;
      const v = clamp(row / (0.29 * h));
      const radius = Math.hypot((col - w * 0.73) / h, row / h - 0.125);
      const glow = dusk ? 52 * Math.exp(-radius * 7) : 0;
      const disc = dusk && radius < 0.055;
      pixels[pos] = disc ? 255 : lerp(dusk ? 153 : 55, dusk ? 255 : 212, v) + glow;
      pixels[pos + 1] = disc ? 243 : lerp(dusk ? 135 : 145, dusk ? 201 : 235, v) + glow;
      pixels[pos + 2] = disc ? 197 : lerp(dusk ? 146 : 196, dusk ? 154 : 242, v) + glow * 0.52;
      pixels[pos + 3] = 255;
    }
  }
}
