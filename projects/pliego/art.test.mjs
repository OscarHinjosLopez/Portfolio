import assert from 'node:assert/strict';
import test from 'node:test';
import { shapes, history, variation, presets, initial } from './art.ts';

test('la geometría es determinista y finita en los extremos', () => {
  for (const p of presets)
    for (const density of [8, 48]) {
      for (const centerX of [-100, 100])
        for (const centerY of [-100, 100]) {
          const design = { ...p, density, centerX, centerY };
          const drawing = shapes(design);
          assert.equal(drawing.length, density);
          assert.doesNotMatch(JSON.stringify(drawing), /NaN|undefined|Infinity|null/);
          assert.deepEqual(drawing, shapes(design));
        }
    }
});

test('un arrastre ocupa un solo paso y una edición nueva descarta el futuro', () => {
  const base = presets[0];
  let state = history(initial(base), { type: 'start' });
  for (let x = 0; x < 90; x++) state = history(state, { type: 'edit', value: { centerX: x } });
  state = history(state, { type: 'finish' });
  assert.equal(state.past.length, 1);
  const undo = history(state, { type: 'undo' });
  assert.deepEqual(undo.present, base);
  assert.deepEqual(history(undo, { type: 'redo' }).present, state.present);
  const edit = history(undo, { type: 'edit', value: { title: 'Otra edición' } });
  assert.equal(edit.future.length, 0);
});

test('las variaciones conservan el texto y cambian de paleta', () => {
  for (const p of presets)
    for (const r of [0, 0.5, 0.999]) {
      const changed = variation(p, () => r);
      assert.equal(changed.title, p.title);
      assert.equal(changed.caption, p.caption);
      assert.notEqual(changed.palette, p.palette);
    }
});
