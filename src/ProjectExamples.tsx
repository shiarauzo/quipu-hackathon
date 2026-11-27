import { Arrow } from "./Brand";
import type { Language } from "./content";
import { pagePath } from "./routes";

const copy = {
  es: {
    title: "Qué puedes construir",
    intro: "Elige una pregunta del reto. Una app pequeña o un notebook reproducible bastan si puedes mostrar la evidencia.",
    demo: "En la demo:",
    start: "Ver una primera consulta",
    examples: [
      ["Buscador visual", "Dibuja las cuerdas de cada quipu en el orden registrado y resalta los grupos que cumplen una regla del modelo de Huánuco.", "Abre un quipu y muestra qué cuerdas coinciden y qué datos faltan."],
      ["Ranking de cinco quipus", "Compara proporciones, posiciones y patrones de color. Explica cómo puntúas cada candidato sin tratar los valores vacíos como ceros.", "Compara el quinto y el sexto puesto y señala qué evidencia cambió el orden."],
      ["Notebook de validación", "Si tu patrón depende del orden, mezcla las cuerdas dentro de cada ficha varias veces y aplica la misma regla al orden original y a cada mezcla.", "Grafica cuántas coincidencias aparecen con el orden original y cuántas al mezclarlo."],
    ],
  },
  en: {
    title: "What you can build",
    intro: "Choose one challenge question. A small app or a reproducible notebook is enough if you can show the evidence.",
    demo: "In the demo:",
    start: "Try a starter query",
    examples: [
      ["Visual pattern finder", "Draw the cords of each quipu in their recorded order and highlight groups that match a rule from the Huánuco model.", "Open a quipu and show which cords match and what data is missing."],
      ["Rank five quipus", "Compare proportions, positions and color patterns. Explain how you score each candidate without treating missing values as zero.", "Compare fifth and sixth place and point to the evidence that changed the order."],
      ["Validation notebook", "If your pattern depends on order, shuffle the cords within each record several times. Apply the same rule to the original order and each shuffle.", "Plot how many matches you find in the original order and in the shuffled data."],
    ],
  },
} as const;

export function ProjectExamples({ language, onRulesPage = false }: { language: Language; onRulesPage?: boolean }) {
  const t = copy[language];
  const quickstart = onRulesPage ? "#empezar" : `${pagePath(language, "rules")}#empezar`;
  return (
    <section id="ejemplos" className="project-examples content-section" data-reveal aria-labelledby="examples-title">
      <div className="section-heading">
        <h2 id="examples-title">{t.title}</h2>
        <p>{t.intro}</p>
      </div>
      <ol className="project-ledger">
        {t.examples.map(([name, description, demo], index) => (
          <li key={name} className="project-entry">
            <span className="project-index" aria-hidden="true">{["I", "II", "III"][index]}</span>
            <h3>{name}</h3>
            <p>{description}</p>
            <p><strong>{t.demo}</strong> {demo}</p>
          </li>
        ))}
      </ol>
      <a className="text-link" href={quickstart}>{t.start}<Arrow diagonal /></a>
    </section>
  );
}
