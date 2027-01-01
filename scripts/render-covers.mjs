import { mkdir, writeFile } from 'node:fs/promises';
import { crc32, deflateSync } from 'node:zlib';
import { makeTerrain, paint, project } from '../projects/cota/terrain.ts';
import { trails } from '../projects/cota/trails.ts';
import { presets, shapes } from '../projects/pliego/art.ts';
import { lines, stops, station } from '../projects/via/network.ts';

const dir = 'public/assets/work';
await mkdir(dir, { recursive: true });
const save = (name, content) =>
  writeFile(
    dir + '/' + name + '.svg',
    '<svg xmlns="http://www.w3.org/2000/svg" width="720" height="800" viewBox="0 0 720 800" font-family="Arial,sans-serif">' +
      content +
      '</svg>',
  );

// Render the same network geometry, print equations and altitude grid as the live demos.
const tracks = lines
  .map(
    (l) =>
      '<polyline points="' +
      l.stops
        .map((id) => {
          const s = station(id);
          return s.x + ',' + s.y;
        })
        .join(' ') +
      '" fill="none" stroke="' +
      l.color +
      '" stroke-width="24" stroke-linejoin="round" stroke-linecap="round"/>',
  )
  .join('');
const nodes = stops
  .map(
    (s) =>
      '<circle cx="' +
      s.x +
      '" cy="' +
      s.y +
      '" r="13" fill="#fffff8" stroke="#131a19" stroke-width="6"/>',
  )
  .join('');
await save(
  'via',
  `<rect width="720" height="800" fill="#edeade"/>
  <defs><pattern id="b" width="65" height="45" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)">
    <path d="M1 1H63V43H1Z M21 1V43M1 28H63" fill="none" stroke="#d3d1c5" stroke-width="1.5"/>
  </pattern></defs>
  <rect width="720" height="800" fill="url(#b)"/>
  <g transform="translate(-315 -66) scale(1.48)">
    <path d="M-25 225C165 243 154 547 334 530S576 353 691 503 880 516 1037 447" fill="none" stroke="#9acedf" stroke-width="43"/>
    ${tracks}${nodes}
  </g>
  <rect width="236" height="139" x="42" y="46" rx="8" fill="#db321f"/>
  <text x="64" y="151" fill="#fffdf5" font-size="108" font-weight="900" letter-spacing="-8">Vía</text>
  <g transform="translate(458,436)">
    <path d="M0 0Q-49-43-49-83a49 49 0 1 1 98 0Q49-43 0 0Z" fill="#161c19" stroke="#fff" stroke-width="5"/>
    <text text-anchor="middle" y="-62" font-size="61" fill="white" font-weight="bold">B</text>
  </g>`,
);

const curves = shapes(presets[0])
  .map(
    (e) =>
      '<ellipse cx="' +
      e.x.toFixed(2) +
      '" cy="' +
      e.y.toFixed(2) +
      '" rx="' +
      e.rx.toFixed(2) +
      '" ry="' +
      e.ry.toFixed(2) +
      '" transform="rotate(' +
      e.tilt.toFixed(2) +
      ' ' +
      e.x +
      ' ' +
      e.y +
      ')"/>',
  )
  .join('');
await save(
  'pliego',
  `<rect width="720" height="800" fill="#c3b4ff"/>
  <g transform="translate(360 400) rotate(-11) scale(.71) translate(-360 -480)">
    <rect x="14" y="18" width="720" height="960" fill="#211332" opacity=".25"/>
    <rect width="720" height="960" fill="#ff592b"/>
    <g fill="#191711">
      <text x="26" y="146" font-size="150" font-weight="900" letter-spacing="-9" textLength="650" lengthAdjust="spacingAndGlyphs">FORMA</text>
      <path d="M34 178H686 M34 819H686 M34 908H686" fill="none" stroke="#191711" stroke-width="4"/>
      <g transform="translate(360 498) rotate(-28)" stroke="#191711" fill="none" stroke-width="7.36">${curves}</g>
      <circle cx="418" cy="445" r="29" fill="#fff5dc"/>
      <circle cx="64" cy="864" r="28"/><circle cx="95" cy="864" r="28" fill="#fff5dc"/>
      <text x="144" y="872" font-size="23" font-weight="700">ESTUDIOS DE MOVIMIENTO</text>
      <text x="687" y="879" text-anchor="end" font-size="46" font-weight="900" letter-spacing="-3">N°28</text>
      <text x="34" y="939" font-size="16" letter-spacing="3">PLIEGO — TALLER GRÁFICO</text>
    </g>
  </g>`,
);

// RGB PNG, filtered by horizontal difference to keep the embedded image small.
function uint(value) {
  const bytes = Buffer.alloc(4);
  bytes.writeUInt32BE(value);
  return bytes;
}
function chunk(tag, body) {
  const bytes = Buffer.concat([Buffer.from(tag), body]);
  return Buffer.concat([uint(body.length), bytes, uint(crc32(bytes))]);
}
function png(view) {
  const { width: w, height: h } = view;
  const pixels = new Uint8ClampedArray(w * h * 4);
  paint(pixels, makeTerrain(), view);
  const bytes = Buffer.alloc(h * (3 * w + 1));
  let p = 0;
  for (let y = 0; y < h; y++) {
    bytes[p++] = 1;
    for (let x = 0; x < w; x++)
      for (let c = 0; c < 3; c++) {
        const index = (y * w + x) * 4 + c;
        bytes[p++] = (pixels[index] - (x ? pixels[index - 4] : 0)) & 255;
      }
  }
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', Buffer.concat([uint(w), uint(h), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(bytes, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]).toString('base64');
}
const view = { width: 540, height: 600, yaw: -0.15, dusk: true };
const points = trails[0].points
  .map((p) => project(p, view))
  .map((p) => p.x.toFixed(2) + ',' + p.y.toFixed(2));
await save(
  'cota',
  `<image href="data:image/png;base64,${png(view)}" width="720" height="800"/>
  <defs><linearGradient id="shade" x2="0" y2="1">
    <stop offset=".55" stop-color="#081a1d" stop-opacity="0"/>
    <stop offset="1" stop-color="#081a1d" stop-opacity=".96"/>
  </linearGradient></defs>
  <rect width="720" height="800" fill="url(#shade)"/>
  <g transform="scale(1.33333)" stroke-linejoin="round" fill="none">
    <polyline stroke="#17231c" stroke-width="7" points="${points.join(' ')}"/>
    <polyline stroke="#d7ff59" stroke-width="4" points="${points.join(' ')}"/>
    ${[points[0], points.at(-1)].map((p) => '<circle transform="translate(' + p + ')" r="9" stroke="#17231c" stroke-width="4" fill="#d7ff59"/>').join('')}
  </g>
  <text x="38" y="745" fill="#fff" font-size="142" letter-spacing="-9" font-weight="bold">Cota</text>
  <path d="M544 730l52-92 52 92h-104Zm56 0 36-64 37 64" fill="none" stroke="#d7ff59" stroke-width="10"/>`,
);
