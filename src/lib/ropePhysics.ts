export type Vec = { x: number; y: number };

export type Node = {
  x: number;
  y: number;
  px: number;
  py: number;
  restX: number;
  restY: number;
  pinned: boolean;
};

export type Rope = {
  nodes: Node[];
  rest: number;
};

export type Drag = { index: number; x: number; y: number };

export function createRope(points: Vec[]): Rope {
  const nodes: Node[] = points.map((point, index) => ({
    x: point.x,
    y: point.y,
    px: point.x,
    py: point.y,
    restX: point.x,
    restY: point.y,
    pinned: index === 0,
  }));
  const span = Math.hypot(
    points[points.length - 1].x - points[0].x,
    points[points.length - 1].y - points[0].y,
  );
  return { nodes, rest: span / Math.max(1, points.length - 1) };
}

function constrain(a: Node, b: Node, rest: number) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dist = Math.hypot(dx, dy) || 1;
  const error = (dist - rest) / dist;
  if (!a.pinned) {
    a.x += dx * error * (b.pinned ? 1 : 0.5);
    a.y += dy * error * (b.pinned ? 1 : 0.5);
  }
  if (!b.pinned) {
    b.x -= dx * error * (a.pinned ? 1 : 0.5);
    b.y -= dy * error * (a.pinned ? 1 : 0.5);
  }
}

export function nearestNode(rope: Rope, point: Vec, skipPinned = true) {
  let found = -1;
  let nearest = Infinity;
  for (let i = 0; i < rope.nodes.length; i++) {
    const node = rope.nodes[i];
    if (skipPinned && node.pinned) continue;
    const dist = Math.hypot(point.x - node.x, point.y - node.y);
    if (dist < nearest) {
      nearest = dist;
      found = i;
    }
  }
  return { index: found, dist: nearest };
}

export function stepRope(
  rope: Rope,
  dt: number,
  options: {
    drag?: Drag | null;
    hover?: Vec | null;
    neighbor?: number;
    restore?: number;
    gravity?: number;
    damping?: number;
  } = {},
) {
  const { nodes, rest } = rope;
  const damping = Math.exp(-(options.damping ?? 3.4) * dt);
  const restore = 1 - Math.exp(-(options.restore ?? 3.6) * dt);
  const gravity = (options.gravity ?? 420) * dt * dt;
  const hover = options.hover ?? null;
  const neighbor = options.neighbor ?? 0;
  const drag = options.drag ?? null;

  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    if (node.pinned) {
      node.x = node.restX;
      node.y = node.restY;
      node.px = node.restX;
      node.py = node.restY;
      continue;
    }
    if (drag && drag.index === i) {
      node.px = node.x;
      node.py = node.y;
      node.x = drag.x;
      node.y = Math.max(nodes[0].y + 8, drag.y);
      continue;
    }
    const vx = (node.x - node.px) * damping;
    const vy = (node.y - node.py) * damping;
    node.px = node.x;
    node.py = node.y;
    node.x += vx;
    node.y += vy + gravity;
    node.x += (node.restX - node.x) * restore;
    node.y += (node.restY - node.y) * restore;

    if (hover) {
      const dx = node.x - hover.x;
      const dy = node.y - hover.y;
      const dist = Math.hypot(dx, dy);
      const reach = 46 + Math.abs(neighbor) * 10;
      if (dist < reach && dist > 0.6) {
        const amount = (1 - dist / reach) ** 2 * (neighbor === 0 ? 7.5 : 2.4);
        node.x += (dx / dist) * amount;
        node.y += (dy / dist) * amount * 0.22;
      }
    }
  }

  const passes = drag ? 18 : 12;
  for (let pass = 0; pass < passes; pass++) {
    nodes[0].x = nodes[0].restX;
    nodes[0].y = nodes[0].restY;
    if (drag) {
      const held = nodes[drag.index];
      if (held && !held.pinned) {
        held.x = drag.x;
        held.y = Math.max(nodes[0].y + 8, drag.y);
      }
    }
    for (let i = 0; i < nodes.length - 1; i++) {
      constrain(nodes[i], nodes[i + 1], rest);
    }
  }
  nodes[0].x = nodes[0].restX;
  nodes[0].y = nodes[0].restY;
}

export function alongRope(rope: Rope, t: number): { x: number; y: number; angle: number } {
  const scaled = t * (rope.nodes.length - 1);
  const i = Math.min(rope.nodes.length - 2, Math.max(0, Math.floor(scaled)));
  const f = scaled - i;
  const a = rope.nodes[i];
  const b = rope.nodes[i + 1];
  return {
    x: a.x + (b.x - a.x) * f,
    y: a.y + (b.y - a.y) * f,
    angle: Math.atan2(b.y - a.y, b.x - a.x),
  };
}
