import { elevation } from './terrain.ts';

export const altitude = (h: number) => Math.round(1220 + h * 1740);
export const km = (distance: number) => distance.toFixed(1).replace('.', ',') + ' km';
export const samples = 240;

function trail(name: string, path: number[][]) {
  const sums = [0];
  for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i],
      [u, v] = path[i - 1];
    sums.push(sums[i - 1] + Math.hypot(x - u, z - v) * 4);
  }
  const length = sums[sums.length - 1];
  // Resample by horizontal distance so the cursor and the profile agree at every bend.
  let segment = 1;
  const raw = Array.from({ length: samples + 1 }, (_, index) => {
    const at = length * (index / samples);
    while (segment < path.length - 1 && sums[segment] < at) segment++;
    const t = (at - sums[segment - 1]) / (sums[segment] - sums[segment - 1]);
    const [ax, az] = path[segment - 1],
      [bx, bz] = path[segment];
    const x = ax + (bx - ax) * t,
      z = az + (bz - az) * t;
    return { x, z, h: elevation(x, z), at };
  });
  const points = raw.map((p, i) => {
    const window = raw.slice(Math.max(0, i - 3), i + 4);
    return { ...p, h: window.reduce((n, q) => n + q.h, 0) / window.length };
  });
  let gain = 0;
  for (let i = 1; i < points.length; i++) {
    gain += Math.max(0, points[i].h - points[i - 1].h) * 1740;
  }
  const peak = Math.max(...points.map((p) => altitude(p.h)));
  return { name, points, length, gain: Math.round(gain), peak };
}

export const trails = [
  trail('Cresta Alba', [
    [-0.62, 0.65],
    [-0.42, 0.51],
    [-0.35, 0.55],
    [-0.26, 0.45],
    [-0.32, 0.39],
    [-0.16, 0.31],
    [-0.03, 0.34],
    [0.09, 0.26],
    [0.01, 0.22],
    [0.18, 0.16],
    [0.27, 0.09],
    [0.19, 0.06],
    [0.24, -0.02],
    [0.13, -0.06],
    [0.175, -0.14],
  ]),
  trail('Paso del Viento', [
    [-0.08, 0.72],
    [-0.15, 0.61],
    [-0.08, 0.51],
    [-0.18, 0.39],
    [-0.08, 0.29],
    [-0.27, 0.21],
    [-0.39, 0.22],
    [-0.44, 0.15],
    [-0.36, 0.1],
    [-0.52, 0.04],
    [-0.63, -0.04],
    [-0.55, -0.09],
    [-0.63, -0.16],
    [-0.585, -0.265],
  ]),
  trail('Loma del Sol', [
    [0.41, 0.69],
    [0.63, 0.63],
    [0.72, 0.51],
    [0.56, 0.48],
    [0.52, 0.33],
    [0.41, 0.2],
    [0.54, 0.12],
    [0.66, 0.17],
    [0.78, 0.09],
    [0.67, 0.02],
    [0.73, -0.12],
    [0.65, -0.18],
    [0.79, -0.26],
    [0.86, -0.3],
  ]),
];
