export type Point = { x: number; y: number; z: number };
export type Cord = { nodes: Point[]; previous: Point[]; segment: number };
export const NODE_COUNT = 13;

export function createCord(length: number): Cord {
  const nodes = Array.from({ length: NODE_COUNT }, (_, i) => ({ x: 0, y: length * i / (NODE_COUNT - 1), z: 0 }));
  return { nodes, previous: nodes.map(p => ({ ...p })), segment: length / (NODE_COUNT - 1) };
}

export function stepCord(cord: Cord, dt: number, drag: { index: number; point: Point } | null) {
  const { nodes, previous, segment } = cord;
  for (let i = 1; i < nodes.length; i++) {
    const p = nodes[i];
    const old = previous[i];
    const damping = Math.exp(-3.4 * dt);
    const dx = p.x - old.x; const dy = p.y - old.y; const dz = p.z - old.z;
    const limit = Math.min(1, segment * 0.22 / (Math.hypot(dx, dy, dz) || 1));
    const vx = dx * damping * limit;
    const vy = dy * damping * limit;
    const vz = dz * damping * limit;
    old.x = p.x; old.y = p.y; old.z = p.z;
    p.x += vx; p.y += vy + Math.max(9.8, segment * 24) * dt * dt; p.z += vz;
  }
  for (let pass = 0; pass < 32; pass++) {
    nodes[0].x = 0; nodes[0].y = 0; nodes[0].z = 0;
    if (drag) Object.assign(nodes[drag.index], drag.point);
    for (let i = 1; i < nodes.length; i++) {
      const a = nodes[i - 1]; const b = nodes[i];
      const dx = b.x - a.x; const dy = b.y - a.y; const dz = b.z - a.z;
      const distance = Math.hypot(dx, dy, dz) || 1;
      const error = (distance - segment) / distance;
      const aFixed = i === 1 || drag?.index === i - 1;
      const bFixed = drag?.index === i;
      const weight = aFixed || bFixed ? 1 : 0.5;
      if (!aFixed) { a.x += dx * error * weight; a.y += dy * error * weight; a.z += dz * error * weight; }
      if (!bFixed) { b.x -= dx * error * weight; b.y -= dy * error * weight; b.z -= dz * error * weight; }
    }
  }
  nodes[0].x = 0; nodes[0].y = 0; nodes[0].z = 0;
}
