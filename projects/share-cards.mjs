import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { Resvg } from '@resvg/resvg-js';
import { create } from 'fontkit';
import woff from 'wawoff2';

const output = new URL('../dist/oscar-portfolio/browser/', import.meta.url);
const location = (relative) => new URL(relative, output);
const read = (relative) => readFile(location(relative), 'utf8');
const origin = (await read('sitemap.xml')).match(/<loc>(https?:\/\/[^/]+)\//)?.[1];
if (!origin) throw new Error('Missing production origin in sitemap');
const svgRoot =
  '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">';
// Fontkit variations need the decompressed OpenType tables.
const compressed = await readFile(location('assets/fonts/sora.woff2'));
const sora = create(Buffer.from(await woff.decompress(compressed)));
const faces = new Map();

// Draw letters as paths so cards are identical on hosts with no installed fonts.
function type(str, x, y, size, weight, color, max, tracking = -0.035, anchor = 'start') {
  if (!faces.has(weight)) {
    faces.set(weight, sora.variationAxes?.wght ? sora.getVariation({ wght: weight }) : sora);
  }
  const face = faces.get(weight);
  const { glyphs, positions } = face.layout(str);
  const ratio = size / face.unitsPerEm;
  let advance = 0;
  const paths = glyphs.map((glyph, index) => {
    const pos = positions[index];
    const d = glyph.path.toSVG();
    const left = advance + pos.xOffset;
    advance += pos.xAdvance + tracking * face.unitsPerEm;
    return d ? '<path transform="translate(' + left + ' ' + pos.yOffset + ')" d="' + d + '"/>' : '';
  });
  const sx = Math.min(ratio, max / advance);
  const dx = anchor === 'middle' ? (advance * sx) / 2 : anchor === 'end' ? advance * sx : 0;
  return (
    '<g fill="' +
    color +
    '" transform="translate(' +
    (x - dx) +
    ' ' +
    y +
    ') scale(' +
    sx +
    ' ' +
    -ratio +
    ')">' +
    paths.join('') +
    '</g>'
  );
}

// Only process the SVG text nodes emitted by our own cover generator.
function outlines(svg) {
  let markup = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  return markup.replace(/<text\b([^>]*)>([^<]*)<\/text>/g, (_, attrs, content) => {
    const attr = (key) => attrs.match(new RegExp('(?:^|\\s)' + key + '="([^"]+)"'))?.[1];
    const size = Number(attr('font-size')) || 16;
    const weight = attr('font-weight') === 'bold' ? 750 : Number(attr('font-weight')) || 600;
    const width =
      { Vía: 187, FORMA: 650, Cota: 430, 'ESTUDIOS DE MOVIMIENTO': 362 }[content] || 630;
    return type(
      content,
      Number(attr('x')) || 0,
      Number(attr('y')) || 0,
      size,
      weight,
      attr('fill') || '#191711',
      width,
      Math.max(-0.05, (Number(attr('letter-spacing')) || 0) / size),
      attr('text-anchor'),
    );
  });
}
const card = async (slug, svg) => {
  const renderer = new Resvg(svgRoot + svg + '</svg>', { font: { loadSystemFonts: false } });
  const png = renderer.render().asPng();
  await writeFile(location('assets/og/' + slug + '.png'), png);
};
const projects = [
  [
    'via',
    'Vía',
    'Angular',
    'Planificador de metro',
    'Plano de colores con líneas de metro y estaciones de enlace.',
    '#fcf8ed',
    '#141713',
    '#bd2818',
  ],
  [
    'pliego',
    'Pliego',
    'React',
    'Taller de carteles',
    'Cartel de impresión naranja con formas geométricas sobre un fondo lila.',
    '#191526',
    '#fff9ec',
    '#c3b4ff',
  ],
  [
    'cota',
    'Cota',
    'Vue 3',
    'Atlas de montaña',
    'Un sendero de color lima recorre un paisaje alpino al atardecer.',
    '#0c1a17',
    '#f7faef',
    '#dcfc5b',
  ],
];

await mkdir(location('assets/og/'), { recursive: true });
const panel = (id, artwork, x, y, scale) =>
  '<g transform="translate(' +
  x +
  ' ' +
  y +
  ') scale(' +
  scale +
  ')">' +
  '<defs><clipPath id="clip-' +
  id +
  '"><rect width="720" height="800" rx="25"/></clipPath></defs>' +
  '<g clip-path="url(#clip-' +
  id +
  ')">' +
  artwork +
  '</g></g>';
const gallery = [];
for (const [index, [slug, name, framework, role, alt, bg, ink, accent]] of projects.entries()) {
  const cover = outlines(await read('assets/work/' + slug + '.svg'));
  gallery.push(panel(slug, cover, 434 + 248 * index, 200, 0.325));
  await card(
    slug,
    '<rect width="1200" height="630" fill="' +
      bg +
      '"/>' +
      type('OHL.', 65, 89, 49, 800, ink, 180, -0.062) +
      type(
        '0' + (index + 1) + '  /  ' + framework.toUpperCase(),
        66,
        236,
        26,
        650,
        accent,
        475,
        0.055,
      ) +
      type(name, 55, 379, 148, 760, ink, 522, -0.043) +
      type(role, 66, 451, 39, 550, ink, 512) +
      type('Oscar Hinjos  /  Frontend Developer', 66, 565, 24, 550, ink, 512) +
      panel(slug, cover, 648, 35, 0.7),
  );

  const file = 'proyectos/' + slug + '/index.html';
  const html = await read(file);
  const url = origin + '/proyectos/' + slug + '/';
  const image = origin + '/assets/og/' + slug + '.png';
  const title = html.match(/<title>(.*?)<\/title>/)?.[1];
  const description = html.match(/<meta\s+name="description"\s+content="([^"]+)"/)?.[1];
  if (!title || !description) throw new Error('Missing metadata for ' + slug);
  const meta = {
    'og:title': title,
    'og:description': description,
    'og:url': url,
    'og:type': 'website',
    'og:locale': 'es_ES',
    'og:site_name': 'Oscar Hinjos',
    'og:image': image,
    'og:image:alt': alt,
    'og:image:type': 'image/png',
    'og:image:width': '1200',
    'og:image:height': '630',
    'twitter:card': 'summary_large_image',
    'twitter:image': image,
    'twitter:image:alt': alt,
    'twitter:title': title,
    'twitter:description': description,
  };
  const app = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name,
    description,
    url,
    image,
    inLanguage: 'es',
    isAccessibleForFree: true,
    browserRequirements: 'JavaScript',
    operatingSystem: 'Any',
    author: { '@type': 'Person', name: 'Oscar Hinjos', url: origin + '/' },
    codeRepository: 'https://github.com/OscarHinjosLopez/Portfolio/tree/main/projects/' + slug,
  };
  const tags = Object.entries(meta).map(([field, value]) => {
    const kind = field.startsWith('og:') ? 'property' : 'name';
    return '<meta ' + kind + '="' + field + '" content="' + value + '" />';
  });
  tags.push('<link rel="canonical" href="' + url + '" />');
  tags.push('<script type="application/ld+json">' + JSON.stringify(app) + '</script>');
  await writeFile(
    location(file),
    html.replace('</head>', () => tags.join('\n') + '\n</head>'),
  );
}

await card(
  'home',
  '<rect width="1200" height="630" fill="#101219"/>' +
    type('OHL.', 50, 93, 52, 800, '#fff', 180, -0.055) +
    type('Frontend Developer', 1140, 88, 34, 600, '#a7bcff', 485, -0.04, 'end') +
    '<path d="M52 136H1148M52 524H1148" stroke="#484d60" stroke-width="2"/>' +
    type('Oscar', 46, 309, 110, 750, '#fff', 355, -0.06) +
    type('Hinjos.', 46, 422, 110, 750, '#fff', 355, -0.06) +
    gallery.join('') +
    type('Angular    /    React    /    Vue 3', 52, 586, 28, 650, '#e3fc52', 710) +
    type('Madrid, ES', 1146, 586, 26, 500, '#fff', 249, -0.025, 'end'),
);
