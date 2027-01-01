import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { startStaticServer } from '../scripts/static-server.mjs';

const origin = 'http://127.0.0.1:4176';
const server = await startStaticServer(4176);
let browser;
const problems = [];

async function checkPage(page, name) {
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator('h1').count(), 1, name);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(overflow <= 1, name + ' overflows by ' + overflow + 'px');
  const report = await new AxeBuilder({ page }).analyze();
  for (const { id, impact, nodes } of report.violations) {
    const description = name + ' ' + impact + ' ' + id + ' ' + nodes.map(n => n.target).join(' | ');
    console.log(description, nodes[0].failureSummary);
    if (['critical', 'serious'].includes(impact)) problems.push(description);
  }
  console.log(name, 'checked', report.passes.length, 'rules passed');
}

async function checkExport(page, format) {
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: new RegExp(format, 'i') }).click(),
  ]);
  try {
    assert.equal(file.suggestedFilename(), 'pliego.' + format);
    assert.equal(await file.failure(), null);
    const bytes = await readFile(await file.path());
    if (format === 'svg') {
      assert.match(bytes.toString(), /<svg/);
      assert.match(bytes.toString(), /MATERIA/);
    } else {
      assert.equal(bytes.toString('ascii', 1, 4), 'PNG');
      assert.equal(bytes.readUInt32BE(16), 2160);
      assert.equal(bytes.readUInt32BE(20), 2880);
    }
    console.log(format, bytes.length, 'bytes');
  } finally {
    await file.delete();
  }
}

async function run(width) {
  const context = await browser.newContext({
    viewport: { width, height: 900 }, locale: 'es-ES', reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.on('pageerror', error => problems.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400) problems.push(response.status() + ' ' + response.url());
  });
  const button = name => page.getByRole('button', { name, exact: true });
  const open = async slug => {
    await page.locator('#work a.open[href*="' + slug + '"]').click();
    await page.waitForURL(origin + '/proyectos/' + slug + '/');
    await page.locator('h1').waitFor();
  };
  const back = async () => {
    await page.getByRole('link', { name: /Porfolio/ }).click();
    await page.waitForURL(origin + '/#work');
    await page.locator('#work h2').waitFor();
  };
  try {
    await page.goto(origin);
    await button('Original').click();
    assert.equal(await button('Original').getAttribute('aria-pressed'), 'true');
    await page.getByRole('link', { name: 'Ver proyectos', exact: true }).click();
    await page.waitForURL(origin + '/#work');
    const images = page.locator('.portrait-photo, #work img');
    assert.equal(await images.count(), 4);
    for (const image of await images.all()) {
      await image.scrollIntoViewIfNeeded();
      await image.evaluate(img => img.decode());
    }
    await checkPage(page, width + ' home');

    await open('via');
    const summary = page.locator('.summary strong').first();
    assert.match(await summary.innerText(), /14\s*min/);
    await checkPage(page, width + ' via');
    await button('Menos cambios').click();
    assert.match(await summary.innerText(), /20\s*min/);
    await button('Intercambiar origen y destino').click();
    await button('Acercar').click();
    assert.equal(await button('Restablecer zoom').innerText(), '150%');
    await page.getByLabel('Simular cierre').selectOption('4');
    assert.match(await summary.innerText(), /14\s*min/);
    await back();

    await open('pliego');
    await checkPage(page, width + ' pliego');
    await button('Umbral').click();
    const title = page.getByLabel('Título', { exact: true });
    await title.fill('MATERIA');
    await title.blur();
    await button('Deshacer').click();
    assert.equal(await title.inputValue(), 'FORMA');
    await button('Rehacer').click();
    assert.equal(await title.inputValue(), 'MATERIA');
    for (const format of ['svg', 'png']) await checkExport(page, format);
    await back();

    await open('cota');
    await page.locator('svg.track').waitFor();
    await checkPage(page, width + ' cota');
    await page.locator('#trail').selectOption('2');
    const position = page.getByRole('slider', { name: 'Posición en la ruta' });
    await position.press('End');
    assert.equal(await position.inputValue(), '240');
    await button('Día').click();
    await button('Reproducir recorrido').click();
    await button('Pausar recorrido').click();
    assert.notEqual(await position.inputValue(), '240');
    await back();
  } finally {
    await context.close();
  }
}

try {
  browser = await chromium.launch();
  for (const width of [1366, 360, 768]) await run(width);
  assert.deepEqual(problems, []);
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
