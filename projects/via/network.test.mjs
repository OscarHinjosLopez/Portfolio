import assert from 'node:assert/strict';
import test from 'node:test';
import { lines, stops, plan, transfer } from './network.ts';

const standard = { direct: false, accessible: false, closed: '' };

test('priorizar un tren directo o ahorrar seis minutos', () => {
  const quick = plan('pl', 'ma', standard);
  const direct = plan('pl', 'ma', { ...standard, direct: true });
  assert.equal(quick.minutes, 14);
  assert.deepEqual(
    quick.legs.map((l) => l.line.id),
    ['3', '1'],
  );
  assert.equal(direct.minutes, 20);
  assert.equal(direct.legs.length, 1);
});

test('casos límite y estaciones aisladas', () => {
  assert.equal(plan('ma', 'ma', standard).minutes, 0);
  assert.equal(plan('ve', 'ma', { ...standard, accessible: true }), null);
  assert.equal(plan('fa', 'ma', { ...standard, closed: '1' }), null);
  assert.equal(plan('no', 'ce', { ...standard, accessible: true }).minutes, 7);
});

test('invariantes de las 17 496 combinaciones de trayecto y preferencias', () => {
  for (const closed of ['', ...lines.map((l) => l.id)]) {
    for (const accessible of [true, false]) {
      for (const a of stops)
        for (const b of stops) {
          const [quick, direct] = [false, true].map((direct) =>
            plan(a.id, b.id, { closed, accessible, direct }),
          );
          assert.equal(Boolean(quick), Boolean(direct));
          if (!quick) continue;
          assert.ok(quick.minutes <= direct.minutes);
          assert.ok(direct.legs.length <= quick.legs.length);
          for (const r of [quick, direct]) {
            assert.equal(
              r.minutes,
              r.legs.reduce((t, l) => t + l.minutes, 0) + Math.max(0, r.legs.length - 1) * transfer,
            );
            let at = a.id;
            for (const leg of r.legs) {
              assert.notEqual(leg.line.id, closed);
              assert.equal(leg.stops[0].id, at);
              if (accessible) assert.ok(leg.stops[0].lift && leg.stops.at(-1).lift);
              at = leg.stops.at(-1).id;
            }
            assert.equal(at, b.id);
          }
        }
    }
  }
});
