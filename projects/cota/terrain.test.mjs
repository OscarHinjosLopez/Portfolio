import assert from 'node:assert/strict';
import test from 'node:test';
import { project, paint, makeTerrain } from './terrain.ts';
import { trails, samples } from './trails.ts';

test('la distancia del perfil es continua y cada ruta queda en el plano visible', () => {
  for (const route of trails) {
    assert.equal(route.points.length, samples + 1);
    assert.equal(route.points[0].at, 0);
    assert.equal(route.points.at(-1).at, route.length);
    assert.ok(route.gain > 0 && route.peak > 0);
    for (const [width, height] of [
      [320, 350],
      [375, 390],
      [820, 430],
      [1440, 520],
      [1920, 740],
    ]) {
      for (let angle = -28; angle <= 28; angle++) {
        const view = { width, height, yaw: (angle * Math.PI) / 180, dusk: true };
        for (const pt of route.points) {
          const { x, y } = project(pt, view);
          assert.ok(x > 0 && x < width && y > 0 && y < height);
        }
      }
    }
  }
});

test('la luz cambia el color sin dejar píxeles transparentes', () => {
  const grid = makeTerrain();
  const view = { width: 240, height: 160, yaw: 0, dusk: false };
  const image = new Uint8ClampedArray(view.width * view.height * 4);
  paint(image, grid, view);
  const day = image.slice();
  paint(image, grid, { ...view, dusk: true });
  assert.notDeepEqual(image, day);
  for (let k = 3; k < image.length; k += 4) assert.equal(image[k], 255);
});
