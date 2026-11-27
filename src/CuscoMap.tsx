import { useEffect, useRef, useState } from "react";
import type { Language } from "./content";
import { cuscoMarks } from "./cuscoStrokes";
import { cuscoDrawingUrl } from "./brand-assets";

const labels = {
  es: [
    { x: cuscoMarks.plaza.x - 6, y: cuscoMarks.plaza.y - 18, text: "Plaza de Armas", anchor: "middle" as const },
    { x: 708, y: 772, text: "KHIPU", anchor: "start" as const },
    { x: 708, y: 802, text: "San Sebastián", anchor: "start" as const },
  ],
  en: [
    { x: cuscoMarks.plaza.x - 6, y: cuscoMarks.plaza.y - 18, text: "Plaza de Armas", anchor: "middle" as const },
    { x: 708, y: 772, text: "KHIPU", anchor: "start" as const },
    { x: 708, y: 802, text: "San Sebastián", anchor: "start" as const },
  ],
} as const;

const MIN_SCALE = 1;
const MAX_SCALE = 3.2;

type View = { x: number; y: number; scale: number };

function clampView(next: View): View {
  const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, next.scale));
  const max = ((scale - 1) / 2) * 100;
  return {
    scale,
    x: Math.min(max, Math.max(-max, next.x)),
    y: Math.min(max, Math.max(-max, next.y)),
  };
}

export function CuscoMap({ language }: { language: Language }) {
  const names = labels[language];
  const fieldRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<View>({ x: 8, y: 12, scale: 1.45 });
  const dragRef = useRef<{ pointerId: number; startX: number; startY: number; origin: View } | null>(null);
  const [view, setView] = useState<View>(viewRef.current);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const field = fieldRef.current;
    if (!field) return;

    const commitView = (next: View) => {
      const clamped = clampView(next);
      viewRef.current = clamped;
      setView(clamped);
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      dragRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        origin: viewRef.current,
      };
      setDragging(true);
      try {
        field.setPointerCapture(event.pointerId);
      } catch {
        // Synthetic events may reject capture.
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      const size = Math.max(field.clientWidth, 1);
      const dx = ((event.clientX - drag.startX) / size) * 100;
      const dy = ((event.clientY - drag.startY) / size) * 100;
      commitView({
        scale: drag.origin.scale,
        x: drag.origin.x + dx,
        y: drag.origin.y + dy,
      });
    };

    const endDrag = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      dragRef.current = null;
      setDragging(false);
      if (field.hasPointerCapture(event.pointerId)) {
        field.releasePointerCapture(event.pointerId);
      }
    };

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const rect = field.getBoundingClientRect();
      const size = Math.max(rect.width, 1);
      const cursorX = ((event.clientX - rect.left) / size - 0.5) * 100;
      const cursorY = ((event.clientY - rect.top) / size - 0.5) * 100;
      const factor = event.deltaY < 0 ? 1.08 : 1 / 1.08;
      const current = viewRef.current;
      const nextScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, current.scale * factor));
      const ratio = nextScale / current.scale;
      commitView({
        scale: nextScale,
        x: cursorX - (cursorX - current.x) * ratio,
        y: cursorY - (cursorY - current.y) * ratio,
      });
    };

    const blockGesture = (event: Event) => event.preventDefault();

    field.addEventListener("pointerdown", onPointerDown);
    field.addEventListener("pointermove", onPointerMove);
    field.addEventListener("pointerup", endDrag);
    field.addEventListener("pointercancel", endDrag);
    field.addEventListener("wheel", onWheel, { passive: false });
    field.addEventListener("gesturestart", blockGesture);
    field.addEventListener("gesturechange", blockGesture);

    return () => {
      field.removeEventListener("pointerdown", onPointerDown);
      field.removeEventListener("pointermove", onPointerMove);
      field.removeEventListener("pointerup", endDrag);
      field.removeEventListener("pointercancel", endDrag);
      field.removeEventListener("wheel", onWheel);
      field.removeEventListener("gesturestart", blockGesture);
      field.removeEventListener("gesturechange", blockGesture);
    };
  }, []);

  return (
    <div
      ref={fieldRef}
      className={`cusco-map-field${dragging ? " is-dragging" : ""}`}
      role="application"
      aria-label={language === "es" ? "Mapa de Cusco. Arrastra para mover, rueda para acercar." : "Map of Cusco. Drag to pan, scroll to zoom."}
      tabIndex={0}
    >
      <div
        className="cusco-map-surface"
        style={{ transform: `translate(${view.x}%, ${view.y}%) scale(${view.scale})` }}
      >
        <img
          className="cusco-plate"
          src={cuscoDrawingUrl}
          width={1400}
          height={1400}
          alt=""
          decoding="async"
          draggable={false}
        />
        <svg className="cusco-map-svg" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <rect
            className="map-ink-mark"
            x={cuscoMarks.plaza.x - 5}
            y={cuscoMarks.plaza.y - 5}
            width="10"
            height="10"
          />
          <rect
            className="map-ink-mark"
            x="690"
            y="758"
            width="10"
            height="10"
          />
          {names.map(label => (
            <text
              key={label.text}
              className={label.text === "KHIPU" ? "map-label map-label-venue" : "map-label"}
              x={label.x}
              y={label.y}
              textAnchor={label.anchor}
            >
              {label.text}
            </text>
          ))}
        </svg>
      </div>
    </div>
  );
}
