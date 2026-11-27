import { test } from "node:test";
import assert from "node:assert/strict";
import { createRope, stepRope } from "../src/lib/ropePhysics.ts";

test("dragged cord stays pinned and settles to rest without stretching", () => {
  const rest = Array.from({ length: 12 }, (_, i) => ({ x: 10, y: i * 20 }));
  const rope = createRope(rest);
  for (let i = 0; i < 180; i++) {
    stepRope(rope, 1 / 120, { drag: { index: 7, x: 80, y: 140 }, gravity: 520, restore: 1.1 });
  }
  assert.equal(rope.nodes[0].x, 10);
  assert.equal(rope.nodes[0].y, 0);
  assert.ok(rope.nodes[7].x > 40);
  for (let i = 0; i < 2400; i++) stepRope(rope, 1 / 120, { gravity: 180, restore: 4.2 });
  rope.nodes.forEach((node, i) => {
    assert.ok(Number.isFinite(node.x + node.y));
    if (!i) return;
    const prev = rope.nodes[i - 1];
    assert.ok(Math.abs(Math.hypot(node.x - prev.x, node.y - prev.y) - rope.rest) < 0.08);
  });
  assert.ok(Math.abs(rope.nodes.at(-1).x - 10) < 1.2);
  assert.ok(Math.abs(rope.nodes.at(-1).y - 220) < 2.5);
});
