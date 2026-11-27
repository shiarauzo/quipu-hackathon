import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCord, stepCord } from '../src/cordPhysics.ts';

test('dragged rope stays attached and settles after release without stretching', () => {
  const cord = createCord(3.8);
  for (let i = 0; i < 180; i++) stepCord(cord, 1 / 120, { index: 8, point: { x: Math.min(i / 180, 1), y: 2.1, z: 0.1 } });
  assert.deepEqual(cord.nodes[0], { x: 0, y: 0, z: 0 });
  assert.ok(cord.nodes[8].x > 0.9);
  for (let i = 0; i < 2400; i++) stepCord(cord, 1 / 120, null);
  cord.nodes.forEach((p, i) => {
    assert.ok(Number.isFinite(p.x + p.y + p.z));
    if (!i) return;
    const a = cord.nodes[i - 1];
    assert.ok(Math.abs(Math.hypot(p.x-a.x, p.y-a.y, p.z-a.z) - cord.segment) < 0.005);
  });
  assert.ok(Math.abs(cord.nodes.at(-1).x) < 0.05);
  assert.ok(Math.abs(cord.nodes.at(-1).y - 3.8) < 0.02);
});
