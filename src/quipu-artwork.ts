import { createCord, NODE_COUNT } from "./cordPhysics.ts";

const colors = ["#aa4935", "#c9822b", "#496f92", "#668764", "#783d67"];
const lengths = [0.42, 0.58, 0.48, 0.7, 0.61, 0.78, 0.68, 0.82, 0.74, 0.66, 0.77, 0.62, 0.7, 0.55, 0.49, 0.4];

function bezier(a: number, b: number, c: number, d: number, t: number) {
  const mt = 1 - t;
  return mt ** 3 * a + 3 * mt ** 2 * t * b + 3 * mt * t ** 2 * c + t ** 3 * d;
}

export function createQuipu(width: number, height: number) {
  const primaryY = height * (width < 540 ? 0.22 : 0.29);
  const left = width * (width < 540 ? 0.05 : 0.06);
  const right = width * (width < 540 ? 0.95 : 0.96);
  return lengths.map((length, index) => {
    const t = 0.035 + index / (lengths.length - 1) * 0.93;
    const root = {
      x: bezier(left, width * 0.3, width * 0.66, right, t),
      y: bezier(primaryY, primaryY - height * 0.07, primaryY + height * 0.11, primaryY - height * 0.03, t),
    };
    return {
      cord: createCord(Math.min(height * length, height - root.y - height * 0.045)),
      root, color: colors[index % colors.length], seed: index + 1,
      width: Math.max(5, Math.min(9, width * 0.007)),
      knotNodes: index % 3 === 0 ? [4, 8] : index % 3 === 1 ? [6, 10] : [5, 9],
    };
  });
}

type Cord = ReturnType<typeof createQuipu>[number];
type Pen = Pick<CanvasRenderingContext2D, "beginPath" | "moveTo" | "lineTo" | "quadraticCurveTo" | "ellipse" | "stroke" | "strokeStyle" | "lineWidth" | "globalAlpha">;

function point(state: Cord, node: number) {
  const { x, y } = state.cord.nodes[node];
  return { x: state.root.x + x, y: state.root.y + y };
}

function rough(seed: number, node: number, pass: number, axis: number) {
  const value = Math.sin(seed * 91.7 + node * 17.13 + pass * 43.71 + axis * 11.9) * 43758.5453;
  return (value - Math.floor(value) - 0.5) * 2;
}

// The interactive canvas and the static brand artwork use the same strokes.
export function drawQuipu(pen: Pen, cords: ReturnType<typeof createQuipu>, width: number, height: number) {
  const first = cords[0].root;
  const last = cords[cords.length - 1].root;
  for (let pass = 0; pass < 5; pass++) {
    pen.beginPath();
    pen.moveTo(first.x - width * 0.04, first.y - height * 0.015 + rough(3, 0, pass, 0) * 3);
    cords.forEach(({ root }, index) => pen.lineTo(root.x + rough(3, index, pass, 1) * 3, root.y + rough(3, index, pass, 2) * 3));
    pen.lineTo(last.x + width * 0.05, last.y - height * 0.02 + rough(3, 19, pass, 0) * 3);
    pen.globalAlpha = pass === 0 ? 0.55 : 0.24;
    pen.strokeStyle = pass === 4 ? colors[1] : colors[0];
    pen.lineWidth = Math.max(3, width * (pass === 0 ? 0.008 : 0.0045));
    pen.stroke();
  }
  for (const state of cords) {
    const { color, width: cordWidth, seed } = state;
    pen.strokeStyle = color;
    for (let pass = 0; pass < 4; pass++) {
      pen.beginPath();
      const start = point(state, 0);
      pen.moveTo(start.x + rough(seed, 0, pass, 0) * 1.8, start.y);
      for (let node = 1; node < NODE_COUNT; node++) {
        const previous = point(state, node - 1);
        const current = point(state, node);
        const px = previous.x + rough(seed, node - 1, pass, 0) * 2.2;
        const py = previous.y + rough(seed, node - 1, pass, 1) * 1.5;
        const cx = current.x + rough(seed, node, pass, 0) * 2.2;
        const cy = current.y + rough(seed, node, pass, 1) * 1.5;
        pen.quadraticCurveTo(px, py, (px + cx) / 2, (py + cy) / 2);
      }
      const end = point(state, NODE_COUNT - 1);
      pen.lineTo(end.x + rough(seed, NODE_COUNT, pass, 0) * 2, end.y);
      pen.globalAlpha = pass === 0 ? 0.62 : 0.25;
      pen.lineWidth = cordWidth * (pass === 0 ? 0.72 : 0.42);
      pen.stroke();
    }
    state.knotNodes.forEach((node, index) => {
      const knot = point(state, node);
      for (let pass = 0; pass < 3; pass++) {
        pen.globalAlpha = pass === 0 ? 0.62 : 0.28;
        pen.lineWidth = cordWidth * (pass === 0 ? 0.65 : 0.38);
        for (let loop = -1; loop <= 1; loop++) {
          pen.beginPath();
          pen.ellipse(knot.x + rough(seed, node + loop, pass, 0) * 1.4,
            knot.y + loop * cordWidth * 0.7 + rough(seed, node + loop, pass, 1),
            cordWidth * (1.25 + index * 0.1), cordWidth * 0.48,
            -0.08 + rough(seed, node, pass, 0) * 0.08, 0, Math.PI * 2);
          pen.stroke();
        }
      }
    });
  }
}
