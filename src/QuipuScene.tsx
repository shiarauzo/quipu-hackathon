import { useEffect, useRef, useState } from "react";
import { stepCord } from "./cordPhysics";
import { createQuipu, drawQuipu } from "./quipu-artwork";

type Vec = { x: number; y: number; z: number };
export default function QuipuScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let cords: ReturnType<typeof createQuipu> = [];
    let frame = 0;
    let previousFrame = performance.now();
    let accumulator = 0;
    let visible = true;
    let pointerActive = false;
    let pointer = { x: -1000, y: -1000 };
    let previousPointer = { ...pointer };
    let pointerDelta = { x: 0, y: 0 };
    let grabbed: { cord: number; node: number; offset: Vec } | null = null;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      pixelRatio = Math.min(window.devicePixelRatio, 1.6);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      cords = createQuipu(width, height);
      draw();
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      context.lineCap = "round";
      context.lineJoin = "round";
      drawQuipu(context, cords, width, height);
    };

    const physics = (dt: number) => {
      const step = 1 / 120;
      accumulator = Math.min(accumulator + dt, step * 5);
      while (accumulator >= step) {
        cords.forEach((state, cordIndex) => {
          if (pointerActive && !grabbed) {
            state.cord.nodes.forEach((node, nodeIndex) => {
              if (!nodeIndex) return;
              const x = state.root.x + node.x;
              const y = state.root.y + node.y;
              const distance = Math.hypot(pointer.x - x, pointer.y - y);
              const reach = Math.max(50, width * 0.06);
              if (distance < reach) {
                const force = (1 - distance / reach) * 0.08;
                node.x += pointerDelta.x * force;
                node.y += pointerDelta.y * force * 0.12;
              }
            });
          }
          const drag = grabbed?.cord === cordIndex
            ? { index: grabbed.node, point: { x: pointer.x - state.root.x + grabbed.offset.x, y: pointer.y - state.root.y + grabbed.offset.y, z: 0 } }
            : null;
          stepCord(state.cord, step, drag);
        });
        accumulator -= step;
      }
      pointerDelta.x *= 0.42;
      pointerDelta.y *= 0.42;
    };

    const render = (now: number) => {
      const dt = Math.min((now - previousFrame) / 1000, 0.04);
      previousFrame = now;
      physics(dt);
      draw();
      if (visible) frame = requestAnimationFrame(render);
    };

    const updatePointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nextPointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      if (pointerActive) {
        previousPointer = pointer;
        pointer = nextPointer;
        pointerDelta = { x: pointer.x - previousPointer.x, y: pointer.y - previousPointer.y };
      } else {
        pointer = nextPointer;
        previousPointer = nextPointer;
        pointerDelta = { x: 0, y: 0 };
      }
      pointerActive = true;
    };

    const pointerDown = (event: PointerEvent) => {
      updatePointer(event);
      let nearest = 36;
      cords.forEach((state, cordIndex) => state.cord.nodes.forEach((node, nodeIndex) => {
        if (!nodeIndex) return;
        const x = state.root.x + node.x;
        const y = state.root.y + node.y;
        const distance = Math.hypot(pointer.x - x, pointer.y - y);
        if (distance < nearest) {
          nearest = distance;
          grabbed = { cord: cordIndex, node: nodeIndex, offset: { x: x - pointer.x, y: y - pointer.y, z: 0 } };
        }
      }));
      if (grabbed) {
        canvas.setPointerCapture(event.pointerId);
        canvas.style.cursor = "grabbing";
      }
    };

    const pointerUp = (event: PointerEvent) => {
      grabbed = null;
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
      canvas.style.cursor = "grab";
      pointerActive = event.pointerType === "mouse";
    };

    const pointerLeave = () => { if (!grabbed) pointerActive = false; };
    canvas.addEventListener("pointermove", updatePointer);
    canvas.addEventListener("pointerdown", pointerDown);
    canvas.addEventListener("pointerup", pointerUp);
    canvas.addEventListener("pointercancel", pointerUp);
    canvas.addEventListener("pointerleave", pointerLeave);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) { previousFrame = performance.now(); frame = requestAnimationFrame(render); }
    }, { rootMargin: "100px" });
    intersection.observe(canvas);
    resize();
    frame = requestAnimationFrame(render);
    setReady(true);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersection.disconnect();
      canvas.removeEventListener("pointermove", updatePointer);
      canvas.removeEventListener("pointerdown", pointerDown);
      canvas.removeEventListener("pointerup", pointerUp);
      canvas.removeEventListener("pointercancel", pointerUp);
      canvas.removeEventListener("pointerleave", pointerLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className={`quipu-canvas${ready ? " is-ready" : ""}`} data-renderer="canvas" aria-hidden="true" />;
}
