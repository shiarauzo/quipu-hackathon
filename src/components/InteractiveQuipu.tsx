import { useEffect, useRef, useState } from "react";
import { createRope, nearestNode, stepRope, type Rope, type Vec } from "../lib/ropePhysics";

import { quipuDrawingUrl } from "../brand-assets";

const SVG_URL = quipuDrawingUrl;
const NODES_MIN = 12;

type Bind = { i: number; t: number; lx: number; ly: number };

type CordView = {
  id: string;
  path: SVGPathElement;
  original: string;
  polylines: Vec[][];
  binds: Bind[][];
  rope: Rope;
};

function tokenize(d: string) {
  return d.match(/[MLCZ]|-?\d*\.?\d+(?:e[-+]?\d+)?/gi) ?? [];
}

function pathToPolylines(d: string): Vec[][] {
  const tokens = tokenize(d);
  const lines: Vec[][] = [];
  let i = 0;
  let cmd = "M";
  let x = 0;
  let y = 0;
  let start: Vec = { x: 0, y: 0 };
  let current: Vec[] = [];

  const read = () => Number(tokens[i++]);
  const cubic = (x1: number, y1: number, x2: number, y2: number, x3: number, y3: number) => {
    const steps = 5;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      const u = 1 - t;
      current.push({
        x: u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3,
        y: u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3,
      });
    }
    x = x3;
    y = y3;
  };

  while (i < tokens.length) {
    const token = tokens[i];
    if (/^[MLCZ]$/i.test(token)) {
      cmd = token.toUpperCase();
      i += 1;
      if (cmd === "Z") {
        if (current.length) {
          current.push({ ...start });
          lines.push(current);
          current = [];
        }
        x = start.x;
        y = start.y;
      }
      continue;
    }
    if (cmd === "M") {
      if (current.length) lines.push(current);
      x = read();
      y = read();
      start = { x, y };
      current = [{ x, y }];
      cmd = "L";
      continue;
    }
    if (cmd === "L") {
      x = read();
      y = read();
      current.push({ x, y });
      continue;
    }
    if (cmd === "C") {
      const x1 = read();
      const y1 = read();
      const x2 = read();
      const y2 = read();
      const x3 = read();
      const y3 = read();
      cubic(x1, y1, x2, y2, x3, y3);
    }
  }
  if (current.length) lines.push(current);
  return lines;
}

function polylinesToPath(lines: Vec[][]) {
  return lines
    .map(line => {
      if (!line.length) return "";
      const head = `M${line[0].x.toFixed(2)},${line[0].y.toFixed(2)}`;
      const rest = line.slice(1).map(p => `L${p.x.toFixed(2)},${p.y.toFixed(2)}`).join("");
      return `${head}${rest}Z`;
    })
    .join("");
}

function bindPoint(point: Vec, rest: Vec[]): Bind {
  let best = 0;
  let bestT = 0;
  let bestDist = Infinity;
  for (let i = 0; i < rest.length - 1; i++) {
    const a = rest[i];
    const b = rest[i + 1];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((point.x - a.x) * dx + (point.y - a.y) * dy) / len2));
    const px = a.x + dx * t;
    const py = a.y + dy * t;
    const dist = Math.hypot(point.x - px, point.y - py);
    if (dist < bestDist) {
      bestDist = dist;
      best = i;
      bestT = t;
    }
  }
  const a = rest[best];
  const b = rest[best + 1];
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const tx = dx / len;
  const ty = dy / len;
  const px = a.x + dx * bestT;
  const py = a.y + dy * bestT;
  return {
    i: best,
    t: bestT,
    lx: (point.x - px) * tx + (point.y - py) * ty,
    ly: (point.x - px) * -ty + (point.y - py) * tx,
  };
}

function mapBind(bind: Bind, live: Vec[]): Vec {
  const i = Math.min(live.length - 2, bind.i);
  const a = live[i];
  const b = live[i + 1];
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const tx = dx / len;
  const ty = dy / len;
  const px = a.x + dx * bind.t;
  const py = a.y + dy * bind.t;
  return {
    x: px + tx * bind.lx - ty * bind.ly,
    y: py + ty * bind.lx + tx * bind.ly,
  };
}

function resample(points: Vec[], count: number): Vec[] {
  if (points.length < 2) return points;
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    lengths.push(lengths[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y));
  }
  const total = lengths[lengths.length - 1] || 1;
  const out: Vec[] = [];
  for (let n = 0; n < count; n++) {
    const target = (n / (count - 1)) * total;
    let i = 1;
    while (i < lengths.length - 1 && lengths[i] < target) i += 1;
    const span = lengths[i] - lengths[i - 1] || 1;
    const t = (target - lengths[i - 1]) / span;
    const a = points[i - 1];
    const b = points[i];
    out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  }
  return out;
}

function svgPoint(svg: SVGSVGElement, clientX: number, clientY: number): Vec {
  const ctm = svg.getScreenCTM();
  if (!ctm) return { x: clientX, y: clientY };
  const point = svg.createSVGPoint();
  point.x = clientX;
  point.y = clientY;
  const mapped = point.matrixTransform(ctm.inverse());
  return { x: mapped.x, y: mapped.y };
}

export default function InteractiveQuipu() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let svg: SVGSVGElement | null = null;
    let cords: CordView[] = [];
    let frame = 0;
    let previous = performance.now();
    let visible = true;
    let hover: Vec | null = null;
    let hoverCord = -1;
    let drag: { cord: number; index: number } | null = null;
    let cancelled = false;

    const paint = () => {
      for (const cord of cords) {
        const live = cord.rope.nodes.map(node => ({ x: node.x, y: node.y }));
        const moved = cord.rope.nodes.some(
          node => !node.pinned && Math.hypot(node.x - node.restX, node.y - node.restY) > 0.55,
        );
        if (!moved) {
          cord.path.setAttribute("d", cord.original);
          continue;
        }
        const deformed = cord.polylines.map((line, lineIndex) =>
          line.map((_, pointIndex) => mapBind(cord.binds[lineIndex][pointIndex], live)),
        );
        cord.path.setAttribute("d", polylinesToPath(deformed));
      }
    };

    const tick = (now: number) => {
      const dt = Math.min((now - previous) / 1000, 0.04);
      previous = now;
      if (!reduced) {
        for (let i = 0; i < cords.length; i++) {
          const active = drag?.cord === i;
          const neighbor = hoverCord >= 0 ? i - hoverCord : 99;
          stepRope(cords[i].rope, dt, {
            drag: active && drag ? { index: drag.index, x: hover?.x ?? 0, y: hover?.y ?? 0 } : null,
            hover: hover && (active || Math.abs(neighbor) <= 2) ? hover : null,
            neighbor: active ? 0 : neighbor,
            gravity: drag ? 480 : 0,
            restore: drag ? 1.2 : 4.4,
          });
        }
        paint();
      }
      if (visible) frame = requestAnimationFrame(tick);
    };

    const pick = (point: Vec) => {
      let found = -1;
      let nearest = 42;
      let node = 1;
      for (let i = 0; i < cords.length; i++) {
        const hit = nearestNode(cords[i].rope, point);
        if (hit.index >= 0 && hit.dist < nearest) {
          nearest = hit.dist;
          found = i;
          node = hit.index;
        }
      }
      return { cord: found, node };
    };

    const onMove = (event: PointerEvent) => {
      if (!svg) return;
      hover = svgPoint(svg, event.clientX, event.clientY);
      if (!drag) {
        const hit = pick(hover);
        hoverCord = hit.cord;
        svg.style.cursor = hit.cord >= 0 ? "grab" : "default";
      }
    };

    const onDown = (event: PointerEvent) => {
      if (!svg) return;
      hover = svgPoint(svg, event.clientX, event.clientY);
      const hit = pick(hover);
      if (hit.cord < 0) return;
      drag = { cord: hit.cord, index: hit.node };
      hoverCord = hit.cord;
      svg.setPointerCapture(event.pointerId);
      svg.style.cursor = "grabbing";
      svg.style.touchAction = "none";
      event.preventDefault();
    };

    const onUp = (event: PointerEvent) => {
      if (!svg) return;
      drag = null;
      if (svg.hasPointerCapture(event.pointerId)) svg.releasePointerCapture(event.pointerId);
      svg.style.cursor = hoverCord >= 0 ? "grab" : "default";
      svg.style.touchAction = "pan-y";
    };

    const onLeave = () => {
      if (!drag) {
        hover = null;
        hoverCord = -1;
      }
    };

    const start = async () => {
      const response = await fetch(SVG_URL);
      const markup = await response.text();
      if (cancelled || !host) return;
      host.innerHTML = markup;
      svg = host.querySelector("svg");
      if (!svg) return;
      svg.setAttribute("class", "quipu-canvas is-ready");
      svg.setAttribute("aria-hidden", "true");
      svg.setAttribute("preserveAspectRatio", "xMidYMin meet");
      svg.style.overflow = "visible";

      const groups = [...svg.querySelectorAll<SVGGElement>('g[data-kind="cord"]')];
      cords = groups.flatMap(group => {
        const path = group.querySelector("path");
        const raw = group.getAttribute("data-skeleton");
        if (!path || !raw) return [];
        const skeleton = JSON.parse(raw) as number[][];
        const rest = resample(
          skeleton.map(([x, y]) => ({ x, y })),
          Math.max(NODES_MIN, skeleton.length),
        );
        const original = path.getAttribute("d") ?? "";
        const polylines = pathToPolylines(original);
        const binds = polylines.map(line => line.map(point => bindPoint(point, rest)));
        return [{
          id: group.id,
          path,
          original,
          polylines,
          binds,
          rope: createRope(rest),
        }];
      });

      svg.addEventListener("pointermove", onMove);
      svg.addEventListener("pointerdown", onDown);
      svg.addEventListener("pointerup", onUp);
      svg.addEventListener("pointercancel", onUp);
      svg.addEventListener("pointerleave", onLeave);
      setReady(true);
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    };

    void start();

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) {
        previous = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }, { rootMargin: "80px" });
    intersection.observe(host);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      intersection.disconnect();
      if (svg) {
        svg.removeEventListener("pointermove", onMove);
        svg.removeEventListener("pointerdown", onDown);
        svg.removeEventListener("pointerup", onUp);
        svg.removeEventListener("pointercancel", onUp);
        svg.removeEventListener("pointerleave", onLeave);
      }
    };
  }, []);

  return <div ref={hostRef} className={`quipu-svg${ready ? " is-ready" : ""}`} />;
}
