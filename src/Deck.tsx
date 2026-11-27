import { useEffect, useState } from "react";
import { InkFrame } from "./Ink";
import type { Language } from "./content";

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
      { kind: "section", title: "Qué construir" },
      { kind: "text", title: "Clasifica patrones.", text: "Agrupa los quipus por lo que comparten." },
      { kind: "text", title: "Visualiza los datos.", text: "Muestra qué tienen en común y qué falta." },
      { kind: "text", title: "Intercambia cuerdas.", text: "Si se puede, qué mensaje nuevo aparece." },
      { kind: "text", title: "Resuélvelo con datos.", text: "Si falta un arqueólogo, el problema sigue siendo de datos." },
      { kind: "text", title: "Sirve a quien investiga.", text: "El jurado es de arqueología y de desarrollo." },
      { kind: "section", title: "Cómo entrar" },
      { kind: "text", title: "Del viernes 27 al domingo 29.", text: "En el Instituto KHIPU, Cusco, o desde cualquier país." },
      { kind: "text", title: "Equipos de 2 a 4.", text: "Historia, arqueología, código, datos u otra profesión. Mayores de 18." },
      { kind: "text", title: "¿Qué quipus se parecen?", text: "En forma, número y color." },
      { kind: "text", title: "¿Cuáles cinco?", text: "Los que mejor representan el modelo, y por qué." },
      { kind: "text", title: "¿El patrón se sostiene?", text: "Demuestra que se puede volver a comprobar." },
      { kind: "section", title: "La entrega" },
      { kind: "text", title: "Elegimos 10 equipos.", text: "Esos diez muestran la demo el domingo." },
      { kind: "text", title: "Nombre del equipo.", text: "Así los llama el jurado." },
      { kind: "text", title: "Link de la demo.", text: "Tiene que abrir delante del jurado." },
      { kind: "text", title: "Un video.", text: "La demo funcionando, de principio a fin." },
      { kind: "text", title: "El dataset.", text: "Qué usaron de la base depurada y cómo lo filtraron." },
      { kind: "text", title: "Código, datos o IA.", text: "Las tres valen. Declara la IA y explica el resultado." },
      { kind: "text", title: "4,800 soles.", text: "2,500, 1,500 y 800. Réplicas de quipus y publicaciones." },
      { kind: "text", title: "Formen el equipo.", text: "Elijan una pregunta y construyan." },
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
      { kind: "section", title: "What to build" },
      { kind: "text", title: "Classify patterns.", text: "Group the quipus by what they share." },
      { kind: "text", title: "Show the data.", text: "What they have in common, and what is missing." },
      { kind: "text", title: "Swap cords.", text: "If it can be done, what new message appears." },
      { kind: "text", title: "Solve it with data.", text: "If the team has no archaeologist, it is still a data problem." },
      { kind: "text", title: "Serve the people who study this.", text: "The jury works in archaeology and in software." },
      { kind: "section", title: "How to join" },
      { kind: "text", title: "Friday 27 to Sunday 29.", text: "At Instituto KHIPU in Cusco, or from any country." },
      { kind: "text", title: "Teams of 2 to 4.", text: "History, archaeology, code, data, or another field. 18 and older." },
      { kind: "text", title: "Which quipus match?", text: "In shape, number and color." },
      { kind: "text", title: "Which five?", text: "The ones that best represent the model, and why." },
      { kind: "text", title: "Does the pattern hold?", text: "Show that it can be checked again." },
      { kind: "section", title: "The handoff" },
      { kind: "text", title: "We choose 10 teams.", text: "Those ten show the demo on Sunday." },
      { kind: "text", title: "A team name.", text: "That is how the jury calls you." },
      { kind: "text", title: "A demo link.", text: "It has to open in front of the jury." },
      { kind: "text", title: "A video.", text: "The demo working, from start to finish." },
      { kind: "text", title: "The dataset.", text: "What you used from the cleaned database, and how you filtered it." },
      { kind: "text", title: "Code, data or AI.", text: "All three count. Declare the AI and explain the result." },
      { kind: "text", title: "4,800 soles.", text: "2,500, 1,500 and 800. Quipu replicas and publications." },
      { kind: "text", title: "Form the team.", text: "Pick one question and build." },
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

export function Deck({ language }: { language: Language }) {
  const deck = copy[language];
  const slides = deck.slides;
  const [index, setIndex] = useState(0);
  const last = slides.length - 1;
  const slide = slides[index];
  const section = slide.kind === "section";

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const next = ["ArrowRight", "ArrowDown", "PageDown", " "].includes(event.key);
      const previous = ["ArrowLeft", "ArrowUp", "PageUp"].includes(event.key);
      if (!next && !previous && event.key !== "Home" && event.key !== "End") return;
      event.preventDefault();
      if (event.key === "Home") setIndex(0);
      else if (event.key === "End") setIndex(last);
      else if (next) setIndex(current => Math.min(current + 1, last));
      else setIndex(current => Math.max(current - 1, 0));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [last]);

  const go = (direction: 1 | -1) => setIndex(current => Math.min(last, Math.max(0, current + direction)));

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
        <div className="deck-slide" aria-live="polite">
          {slide.kind === "cover" ? (
            <>
              <CoverMark mark={deck.mark} word={deck.word} label={deck.label} />
              <p>{slide.text}</p>
            </>
          ) : (
            <>
              <h1>{slide.title}</h1>
              {slide.kind === "text" ? <p>{slide.text}</p> : null}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
