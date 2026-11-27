import { useEffect, useRef, useState } from "react";
import { CuscoMap } from "./CuscoMap";
import { InkFrame } from "./Ink";
import type { Language } from "./content";
import peopleRow from "./people-row.svg?raw";

const cordColors = ["clay", "ochre", "blue", "green", "violet"] as const;

const copy = {
  es: {
    mark: "Hackathon del",
    word: "quipu",
    label: "Hackathon del quipu",
    slides: [
      { kind: "cover", text: "Del 27 al 29 de noviembre, en Cusco y online." },
      { kind: "section", title: "El quipu" },
      { kind: "text", title: "Un instrumento de cuerdas.", text: "Comunicaba información con nudos, color, distancia y orden." },
      { kind: "text", title: "Se puede reprogramar.", text: "Cambias un nudo, un color o una cuerda, y cambia el mensaje." },
      { kind: "section", title: "El problema" },
      { kind: "text", title: "Las bases de datos se mezclan.", text: "Hay quipus falsos, tipos distintos y lecturas que la historia ya refutó." },
      { kind: "text", title: "Hay una base depurada.", text: "Está lista para buscar lo que dejaron los incas." },
      { kind: "text", title: "KHIPU abre esta hackatón.", text: "Quiere más patrones en los quipus peruanos, con IA y con ideas nuevas." },
      { kind: "logos", title: "Organizan.", who: "organizers" },
      { kind: "logos", title: "Apoya.", who: "sponsor" },
      { kind: "section", title: "Qué construir" },
      { kind: "text", title: "Clasifica patrones.", text: "Agrupa los quipus por lo que comparten." },
      { kind: "text", title: "Visualiza los datos.", text: "Muestra qué tienen en común y qué falta." },
      { kind: "text", title: "Intercambia cuerdas.", text: "Si se puede, qué mensaje nuevo aparece." },
      { kind: "text", title: "Resuélvelo con datos.", text: "Si falta un arqueólogo, el problema sigue siendo de datos." },
      { kind: "text", title: "Sirve a quien investiga.", text: "El jurado es de arqueología y de desarrollo." },
      { kind: "section", title: "Cómo entrar" },
      { kind: "place", title: "Del viernes 27 al domingo 29.", text: "En el Instituto KHIPU, Cusco, o desde cualquier país." },
      { kind: "teams", title: "Equipos de 2 a 4.", items: ["Historia", "Arqueología", "Código", "Datos", "Otra profesión", "Mayores de 18"] },
      { kind: "text", title: "¿Qué quipus se parecen?", text: "En forma, número y color." },
      { kind: "list", title: "Pasan 10 equipos.", items: ["La pregunta se entiende.", "Usa la base depurada.", "La demo funciona.", "El equipo lo explica.", "El resultado se puede comprobar.", "Sirve a quien investiga."] },
      { kind: "list", title: "La entrega.", items: ["Nombre del equipo.", "Link de la demo, en vivo.", "Un video, de principio a fin.", "Qué usaron del dataset.", "Código, datos o IA, declarada."] },
      {
        kind: "prizes",
        title: "4,800 soles.",
        prizes: [
          { place: "Primer lugar", amount: "2,500", extra: "Réplica de quipu y publicación" },
          { place: "Segundo lugar", amount: "1,500", extra: "Réplica de quipu y publicación" },
          { place: "Tercer lugar", amount: "800", extra: "Réplica de quipu" },
        ],
      },
      { kind: "close" },
    ],
  },
  en: {
    mark: "hackathon",
    word: "quipu",
    label: "Quipu hackathon",
    slides: [
      { kind: "cover", text: "27 to 29 November, in Cusco and online." },
      { kind: "section", title: "The quipu" },
      { kind: "text", title: "An instrument of cords.", text: "It carried information in knots, color, distance and order." },
      { kind: "text", title: "It can be reprogrammed.", text: "Change a knot, a color or a cord, and the message changes." },
      { kind: "section", title: "The problem" },
      { kind: "text", title: "The databases are mixed.", text: "Some include fake quipus, different types, and readings historians already rejected." },
      { kind: "text", title: "There is a cleaned database.", text: "It is ready for what the Incas left behind." },
      { kind: "text", title: "KHIPU is opening this hackathon.", text: "It wants more patterns in Peruvian quipus, with AI and with new ideas." },
      { kind: "logos", title: "Organized by.", who: "organizers" },
      { kind: "logos", title: "Supported by.", who: "sponsor" },
      { kind: "section", title: "What to build" },
      { kind: "text", title: "Classify patterns.", text: "Group the quipus by what they share." },
      { kind: "text", title: "Show the data.", text: "What they have in common, and what is missing." },
      { kind: "text", title: "Swap cords.", text: "If it can be done, what new message appears." },
      { kind: "text", title: "Solve it with data.", text: "If the team has no archaeologist, it is still a data problem." },
      { kind: "text", title: "Serve the people who study this.", text: "The jury works in archaeology and in software." },
      { kind: "section", title: "How to join" },
      { kind: "place", title: "Friday 27 to Sunday 29.", text: "At Instituto KHIPU in Cusco, or from any country." },
      { kind: "teams", title: "Teams of 2 to 4.", items: ["History", "Archaeology", "Code", "Data", "Another field", "18 and older"] },
      { kind: "text", title: "Which quipus match?", text: "In shape, number and color." },
      { kind: "list", title: "10 teams go on.", items: ["The question is clear.", "It uses the cleaned database.", "The demo works.", "The team can explain it.", "The result can be checked again.", "It serves the people who study this."] },
      { kind: "list", title: "The handoff.", items: ["A team name.", "A live demo link.", "A video, start to finish.", "What they used from the dataset.", "Code, data or AI, declared."] },
      {
        kind: "prizes",
        title: "4,800 soles.",
        prizes: [
          { place: "First place", amount: "2,500", extra: "Quipu replica and publication" },
          { place: "Second place", amount: "1,500", extra: "Quipu replica and publication" },
          { place: "Third place", amount: "800", extra: "Quipu replica" },
        ],
      },
      { kind: "close" },
    ],
  },
} as const;

function CoverMark({ mark, word, label }: { mark: string; word: string; label: string }) {
  return (
    <h1 className="deck-mark" aria-label={label}>
      <span className="deck-mark-line">{mark}</span>
      <span className="deck-mark-word" aria-hidden="true">
        {Array.from(word).map((char, index) => (
          <span key={`${char}-${index}`} className={`deck-cord deck-cord-${cordColors[index]}`}>{char}</span>
        ))}
      </span>
    </h1>
  );
}

type Slide = (typeof copy)[Language]["slides"][number];

const confetti = Array.from({ length: 36 }, (_, index) => ({
  x: `${(index * 37) % 100}%`,
  delay: `${180 + (index % 8) * 35}ms`,
  drift: `${((index % 5) - 2) * 36}px`,
  spin: `${index % 2 === 0 ? 160 : -140}deg`,
  color: cordColors[index % cordColors.length],
}));

const organizerMarks = [
  { src: "/partners/inkalab-logo.webp", alt: "Inkalab" },
  { src: "/partners/proyecto-quipu-logo.webp", alt: "Proyecto Quipu" },
  { src: "/partners/khipu-logo.webp", alt: "Instituto KHIPU" },
  { src: "/partners/arandano-ink.svg", alt: "Arandano" },
] as const;

const sponsorMarks = [
  { src: "/partners/khipux-logo.webp", alt: "KHIPUx" },
] as const;

function SlideFace({ slide, deck, language }: { slide: Slide; deck: (typeof copy)[Language]; language: Language }) {
  if (slide.kind === "close") {
    return (
      <h1 className="deck-close">Start hacking.</h1>
    );
  }
  if (slide.kind === "cover") {
    return (
      <>
        <CoverMark mark={deck.mark} word={deck.word} label={deck.label} />
        <p>{slide.text}</p>
      </>
    );
  }
  if (slide.kind === "logos") {
    const marks = slide.who === "sponsor" ? sponsorMarks : organizerMarks;
    return (
      <div className={slide.who === "sponsor" ? "deck-logos is-sponsor" : "deck-logos"}>
        <h1>{slide.title}</h1>
        <div className="deck-logo-row">
          {marks.map(mark => <img key={mark.alt} src={mark.src} alt={mark.alt} />)}
        </div>
      </div>
    );
  }
  if (slide.kind === "list") {
    return (
      <div className="deck-list">
        <h1>{slide.title}</h1>
        <ol>
          {slide.items.map(item => <li key={item}>{item}</li>)}
        </ol>
      </div>
    );
  }
  if (slide.kind === "teams") {
    return (
      <div className="deck-teams">
        <div>
          <h1>{slide.title}</h1>
          <ul>
            {slide.items.map(item => <li key={item}>{item}</li>)}
          </ul>
        </div>
        <div className="deck-people" dangerouslySetInnerHTML={{ __html: peopleRow }} />
      </div>
    );
  }
  if (slide.kind === "prizes") {
    return (
      <div className="deck-prizes">
        <div className="deck-confetti" aria-hidden="true">
          {confetti.map((piece, index) => (
            <i
              key={index}
              className={`deck-confetti-piece deck-cord-${piece.color}`}
              style={{
                left: piece.x,
                animationDelay: piece.delay,
                ["--drift" as string]: piece.drift,
                ["--spin" as string]: piece.spin,
              }}
            />
          ))}
        </div>
        <h1>{slide.title}</h1>
        <div className="deck-prize-cards">
          {slide.prizes.map(prize => (
            <article className="deck-prize-card" key={prize.place}>
              <p className="deck-prize-place">{prize.place}</p>
              <p className="deck-prize-amount"><span>S/</span>{prize.amount}</p>
              <p className="deck-prize-extra">{prize.extra}</p>
            </article>
          ))}
        </div>
      </div>
    );
  }
  if (slide.kind === "place") {
    return (
      <div className="deck-place">
        <div>
          <h1>{slide.title}</h1>
          <p>{slide.text}</p>
        </div>
        <div className="deck-map">
          <figure className="cusco-map is-written">
            <CuscoMap language={language} />
          </figure>
        </div>
      </div>
    );
  }
  return (
    <>
      <h1>{slide.title}</h1>
      {slide.kind === "text" ? <p>{slide.text}</p> : null}
    </>
  );
}

type Layer = { index: number; role: "in" | "out"; direction: 1 | -1; id: number; ready: boolean };

export function Deck({ language }: { language: Language }) {
  const deck = copy[language];
  const slides = deck.slides;
  const last = slides.length - 1;
  const reduced = useRef(false);
  const [layers, setLayers] = useState<Layer[]>([{ index: 0, role: "in", direction: 1, id: 0, ready: true }]);
  const active = layers.find(layer => layer.role === "in") ?? layers[0];
  const section = slides[active.index].kind === "section";

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  useEffect(() => {
    if (!layers.some(layer => layer.role === "in" && !layer.ready)) return;
    const frame = requestAnimationFrame(() => {
      setLayers(current => current.map(layer => layer.role === "in" && !layer.ready ? { ...layer, ready: true } : layer));
    });
    return () => cancelAnimationFrame(frame);
  }, [layers]);

  const goTo = (next: number) => {
    setLayers(current => {
      const shown = current.find(layer => layer.role === "in") ?? current[0];
      const index = Math.min(last, Math.max(0, next));
      if (shown.index === index) return current;
      if (reduced.current) return [{ index, role: "in", direction: 1, id: shown.id + 1, ready: true }];
      const direction: 1 | -1 = index > shown.index ? 1 : -1;
      return [
        { ...shown, role: "out", direction },
        { index, role: "in", direction, id: shown.id + 1, ready: false },
      ];
    });
  };

  const goToRef = useRef(goTo);
  goToRef.current = goTo;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const next = ["ArrowRight", "ArrowDown", "PageDown", " "].includes(event.key);
      const previous = ["ArrowLeft", "ArrowUp", "PageUp"].includes(event.key);
      if (!next && !previous && event.key !== "Home" && event.key !== "End") return;
      event.preventDefault();
      const shown = layers.find(layer => layer.role === "in");
      const index = shown?.index ?? 0;
      if (event.key === "Home") goToRef.current(0);
      else if (event.key === "End") goToRef.current(last);
      else goToRef.current(index + (next ? 1 : -1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [last, layers]);

  const go = (direction: 1 | -1) => {
    const shown = layers.find(layer => layer.role === "in") ?? layers[0];
    goTo(shown.index + direction);
  };

  return (
    <main
      id="main"
      className={section ? "deck is-section" : "deck"}
      onClick={(event) => {
        if (event.target instanceof HTMLElement && event.target.closest("a")) return;
        go(event.clientX > window.innerWidth * 0.28 ? 1 : -1);
      }}
    >
      <div className="frame">
        <InkFrame />
        {layers.map(layer => {
          const slide = slides[layer.index];
          const entering = layer.role === "in";
          return (
            <div
              key={layer.id}
              className={`deck-slide${entering ? " is-in" : " is-out"}${layer.ready ? " is-ready" : ""}${slide.kind === "section" ? " is-section" : ""}`}
              data-direction={layer.direction}
              aria-live={entering ? "polite" : undefined}
              aria-hidden={entering ? undefined : true}
              onTransitionEnd={(event) => {
                if (entering || event.target !== event.currentTarget || event.propertyName !== "filter") return;
                setLayers(current => current.filter(item => item.id !== layer.id));
              }}
            >
              <SlideFace slide={slide} deck={deck} language={language} />
            </div>
          );
        })}
      </div>
    </main>
  );
}
