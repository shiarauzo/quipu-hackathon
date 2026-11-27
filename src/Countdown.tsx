import { useEffect, useRef } from "react";
import type { Language } from "./content";
import { eventCheckIn } from "./event";

const PER_SET = 6;

/** Spade tip, narrow stem, short counterweight. Wider than the minute hand, still a line. */
const hourHand =
  "M50 25.6 L53.1 33.2 L51.2 34.9 L51.2 49.15 L51.45 50.7 L50.6 53.5 L50 55.05 L49.4 53.5 L48.55 50.7 L48.8 49.15 L48.8 34.9 L46.9 33.2 Z";

/** Longer lozenge tip and a thinner stem than the hour hand. */
const minuteHand =
  "M50 13.8 L52.5 21.2 L51 22.9 L51 49.2 L51.22 50.65 L50.52 53.6 L50 55.2 L49.48 53.6 L48.78 50.65 L49 49.2 L49 22.9 L47.5 21.2 Z";

function PocketWatch() {
  return (
    <div className="pocket-watch">
      <img src="/watch-ink.png" alt="" width={529} height={590} />
      <div className="pocket-face" aria-hidden="true">
        <svg viewBox="0 0 100 100">
          <circle className="pocket-face-disk" cx="50" cy="50" r="47" />
          <g className="pocket-sun">
            {Array.from({ length: 12 }, (_, index) => (
              <line
                key={index}
                x1="50"
                y1="34"
                x2="50"
                y2="40"
                transform={`rotate(${index * 30} 50 50)`}
              />
            ))}
            <circle cx="50" cy="50" r="8" />
            <circle className="pocket-sun-core" cx="50" cy="50" r="3.2" />
          </g>
          <g className="pocket-hand pocket-hand-hour">
            <path d={hourHand} />
          </g>
          <g className="pocket-hand pocket-hand-minute">
            <path d={minuteHand} />
          </g>
        </svg>
      </div>
    </div>
  );
}

export function Countdown({ language }: { language: Language }) {
  const es = language === "es";
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const place = () => {
      const track = trackRef.current;
      if (!track) return;
      const now = new Date();
      const hours = now.getHours() % 12;
      const minutes = now.getMinutes();
      const seconds = now.getSeconds() + now.getMilliseconds() / 1000;
      const hourDeg = (hours + minutes / 60) * 30;
      const minuteDeg = (minutes + (reduced ? 0 : seconds / 60)) * 6;
      track.style.setProperty("--hour-turn", `${hourDeg}deg`);
      track.style.setProperty("--minute-turn", `${minuteDeg}deg`);
    };
    place();
    if (reduced) return;
    const loop = () => {
      place();
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);

  const dates = es ? "del 27 - 29 nov 2026" : "27 - 29 Nov 2026";
  const duration = es ? "Dura 42 h 30 min en total" : "Lasts 42 h 30 min in total";

  return (
    <section
      id="cuenta-regresiva"
      className="snap-section snap-stop pocket-screen"
      aria-label={es ? "Fechas" : "Dates"}
    >
      <div className="snap-reveal pocket-layout">
        <div
          className="pocket-viewport"
          role="timer"
          aria-live="off"
          aria-label={dates}
          data-check-in={eventCheckIn}
        >
          <div className="pocket-track" ref={trackRef}>
            {[0, 1].map((set) => (
              <div className="pocket-set" key={set} aria-hidden={set === 1 ? true : undefined}>
                {Array.from({ length: PER_SET }, (_, index) => (
                  <PocketWatch key={index} />
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="pocket-caption">
          <p className="pocket-edge">{dates}</p>
          <p className="pocket-edge pocket-edge-end">{duration}</p>
        </div>
      </div>
    </section>
  );
}
