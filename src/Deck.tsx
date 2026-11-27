import { useEffect, useState } from "react";
import type { Language } from "./content";
import { pagePath } from "./routes";

const copy = {
  es: [
    { title: "Empieza la hackatón." },
    { title: "Arqueología, historia y código.", text: "Sobre los mismos quipus." },
    { title: "Dibuja las cuerdas.", text: "Marca las que cumplen una regla del modelo de Huánuco." },
    { title: "Elige cinco quipus.", text: "Ordena los candidatos y muestra qué evidencia movió el puesto." },
    { title: "Mezcla el orden.", text: "Compara el patrón original con el azar." },
    { title: "¿Qué quipus se parecen al modelo?", text: "En estructura, números y color." },
    { title: "¿Cuáles cinco lo representan mejor?", text: "Y qué evidencia sostiene esa lista." },
    { title: "¿Cómo demuestras que el patrón se sostiene?", text: "Una regularidad que se puede volver a comprobar." },
    { title: "Inkalab, Proyecto Quipu e Instituto KHIPU.", text: "Con el apoyo de KHIPUx." },
    { title: "De 2 a 4 personas.", text: "Hasta 35 equipos. Una persona, un solo equipo." },
    { title: "En Cusco o desde cualquier país.", text: "Mayores de 18." },
    { title: "Elijan una pregunta.", text: "Nivel 1, 2 o 3, al formar el equipo." },
    { title: "4,800 soles en premios.", text: "2,500, 1,500 y 800. Réplicas de quipus y publicaciones." },
    { title: "Formen el equipo.", link: "Leer las bases" },
  ],
  en: [
    { title: "The hackathon starts." },
    { title: "Archaeology, history and code.", text: "On the same quipus." },
    { title: "Draw the cords.", text: "Mark the ones that match a rule from the Huánuco model." },
    { title: "Pick five quipus.", text: "Rank the candidates and show what evidence moved a place." },
    { title: "Shuffle the order.", text: "Compare the original pattern with chance." },
    { title: "Which quipus resemble the model?", text: "In structure, numbers and color." },
    { title: "Which five represent it best?", text: "And what evidence supports that list." },
    { title: "How do you show the pattern holds?", text: "A regularity you can check again." },
    { title: "Inkalab, Proyecto Quipu and Instituto KHIPU.", text: "With support from KHIPUx." },
    { title: "2 to 4 people.", text: "Up to 35 teams. One person, one team." },
    { title: "In Cusco or from any country.", text: "18 and older." },
    { title: "Choose one question.", text: "Level 1, 2 or 3, when the team forms." },
    { title: "4,800 soles in prizes.", text: "2,500, 1,500 and 800. Quipu replicas and publications." },
    { title: "Form the team.", link: "Read the rules" },
  ],
} as const;

export function Deck({ language }: { language: Language }) {
  const slides = copy[language];
  const [index, setIndex] = useState(0);
  const last = slides.length - 1;
  const slide = slides[index];

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && event.target.closest("a, button, input, textarea")) return;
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
      className="deck"
      onClick={(event) => {
        if (event.target instanceof HTMLElement && event.target.closest("a")) return;
        go(event.clientX > window.innerWidth * 0.28 ? 1 : -1);
      }}
    >
      <div className="deck-slide" aria-live="polite">
        <h1>{slide.title}</h1>
        {"text" in slide ? <p>{slide.text}</p> : null}
        {"link" in slide ? <a href={pagePath(language, "rules")}>{slide.link}</a> : null}
      </div>
    </main>
  );
}
