import assert from 'node:assert/strict';
import test from 'node:test';
import { Raycaster, Vector3 } from 'three';
import { landmarks, makeFigure, pickedPart } from '../src/course/body-study/figure.ts';
import { words } from '../src/course/body-study/words.ts';

test('each study marker picks its own vocabulary term on the visible figure', () => {
  const figure = makeFigure();
  figure.updateMatrixWorld(true);
  for (const { id } of words) {
    const angle = ['back', 'bottom'].includes(id) ? Math.PI - 0.18 : id === 'ear' ? 0.72 : 0.1;
    const direction = new Vector3(Math.sin(angle), 1.02 / 8, Math.cos(angle)).normalize();
    const origin = new Vector3(...landmarks[id]).addScaledVector(direction, 9);
    const ray = new Raycaster(origin, direction.negate());
    const [hit] = ray.intersectObjects(figure.children);
    assert.ok(hit, `Missing surface for ${id}`);
    assert.equal(pickedPart(hit, hit.point), id, `Marker for ${id}`);
  }
});
