import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const config = JSON.parse(await readFile('angular.json', 'utf8'));
const project = Object.values(config.projects).find(
  (project) => project.projectType === 'application',
);
const build = project.architect.build;
const options = { ...build.options, ...build.configurations[build.defaultConfiguration] };
const output = options.outputPath;
assert.ok(output, 'Set an explicit outputPath in angular.json');
const root =
  typeof output === 'string'
    ? path.join(output, 'browser')
    : path.join(output.base, output.browser ?? 'browser');
const source = await readFile('src/app/core/config/site.config.ts', 'utf8');
const origin = source.match(/url:\s*'([^']+)'/)?.[1];
assert.ok(origin);
const routes = [
  [
    '/',
    'Oscar Hinjos | Frontend Engineer | Angular & TypeScript',
    'Frontend',
    ['Person', 'WebSite', 'ProfilePage'],
    'home',
  ],
];
const decode = (text) =>
  text.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#39;', "'");
const attribute = (tag, name) =>
  decode(tag.match(new RegExp(`\\b${name}="([^"]*)"`, 'i'))?.[1] ?? '');
for (const [route, title, heading, types, image] of routes) {
  const file = path.join(root, route, 'index.html');
  const html = await readFile(file, 'utf8');
  assert.equal(decode(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? ''), title);
  assert.match(html, /<html[^>]*lang="es"/);
  const h1 = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? '';
  assert.ok(
    decode(
      h1
        .replace(/<[^>]*>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim(),
    ).includes(heading),
  );
  const tags = html.match(/<meta\b[^>]*>/gi) ?? [];
  const meta = (key) => {
    const matches = tags.filter(
      (tag) => attribute(tag, 'name') === key || attribute(tag, 'property') === key,
    );
    assert.equal(matches.length, 1, `${route}: ${key} must occur once`);
    const content = attribute(matches[0], 'content');
    assert.ok(content);
    return content;
  };
  assert.ok(meta('description').length > 80);
  assert.equal(meta('robots'), 'index,follow');
  const links = (html.match(/<link\b[^>]*>/gi) ?? []).filter(
    (tag) => attribute(tag, 'rel') === 'canonical',
  );
  assert.equal(links.length, 1);
  assert.equal(attribute(links[0], 'href'), origin + route);
  assert.equal(meta('og:title'), title);
  assert.equal(meta('og:description'), meta('description'));
  assert.equal(meta('og:url'), origin + route);
  assert.equal(meta('og:type'), route === '/' ? 'website' : 'article');
  assert.equal(meta('og:locale'), 'es_ES');
  meta('og:site_name');
  meta('og:image:alt');
  assert.equal(meta('og:image'), `${origin}/assets/og/${image}.png`);
  assert.equal(meta('og:image:width'), '1200');
  assert.equal(meta('og:image:height'), '630');
  assert.equal(meta('og:image:type'), 'image/png');
  assert.equal(meta('twitter:card'), 'summary_large_image');
  assert.equal(meta('twitter:title'), title);
  assert.equal(meta('twitter:description'), meta('description'));
  assert.equal(meta('twitter:image'), meta('og:image'));
  meta('twitter:image:alt');
  const scripts = [
    ...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi),
  ];
  assert.equal(scripts.length, 1);
  const data = JSON.parse(scripts[0][1]);
  assert.equal(data['@context'], 'https://schema.org');
  assert.deepEqual(
    data['@graph'].map((node) => node['@type']),
    types,
  );
  console.log(
    `${file}: content + complete metadata + JSON-LD (${Buffer.byteLength(scripts[0][1])} bytes) OK`,
  );
}
const demos = ['via', 'pliego', 'cota'];
for (const slug of demos) {
  const html = await readFile(path.join(root, 'proyectos', slug, 'index.html'), 'utf8');
  const base = origin + '/proyectos/' + slug + '/';
  const links = html.match(/<link\b[^>]*>/gi) ?? [];
  const tags = html.match(/<meta\b[^>]*>/gi) ?? [];
  const link = links.find((tag) => attribute(tag, 'rel') === 'canonical');
  assert.ok(link);
  assert.equal(attribute(link, 'href'), base);
  const get = (name) =>
    attribute(
      tags.find((tag) => [attribute(tag, 'property'), attribute(tag, 'name')].includes(name)) ?? '',
      'content',
    );
  assert.equal(get('og:url'), base);
  assert.equal(get('og:image'), origin + '/assets/og/' + slug + '.png');
  assert.equal(get('twitter:image'), get('og:image'));
  assert.equal(get('og:description'), get('description'));
  assert.ok(get('og:title').includes('Oscar Hinjos'));
  assert.ok(get('og:image:alt').length > 15);
  const json = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  assert.ok(json);
  const structured = JSON.parse(json);
  assert.equal(structured['@type'], 'WebApplication');
  assert.equal(structured.url, base);
}
for (const image of ['home', ...demos]) {
  const png = await readFile(path.join(root, 'assets/og', `${image}.png`));
  assert.equal(png.subarray(1, 4).toString(), 'PNG');
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  assert.ok(png.length < 1_000_000);
  console.log(`${image}.png: 1200×630, ${png.length} bytes`);
}
for (const [route, robots] of [
  ['design-system', 'noindex,follow'],
  ['404', 'noindex,nofollow'],
]) {
  const html = await readFile(path.join(root, route, 'index.html'), 'utf8');
  const tag = (html.match(/<meta\b[^>]*>/gi) ?? []).find(
    (tag) => attribute(tag, 'name') === 'robots',
  );
  assert.equal(attribute(tag ?? '', 'content'), robots);
  if (route === '404') {
    assert.equal(
      (html.match(/<link\b[^>]*>/gi) ?? []).filter((tag) => attribute(tag, 'rel') === 'canonical')
        .length,
      0,
    );
  }
  assert.ok(!html.includes('"@type":"Person"'));
}
assert.match(
  await readFile(path.join(root, 'robots.txt'), 'utf8'),
  new RegExp(`Sitemap: ${origin.replaceAll('.', '\\.')}/sitemap.xml`),
);
const sitemap = await readFile(path.join(root, 'sitemap.xml'), 'utf8');
assert.deepEqual(
  [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]),
  [origin + '/', ...demos.map((slug) => origin + '/proyectos/' + slug + '/')],
);
await stat(path.join(root, '404/index.html'));
console.log('Portfolio, demos, robots, sitemap (4 URLs) and 4 social previews: OK');
