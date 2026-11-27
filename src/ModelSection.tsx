import { Arrow } from "./Brand";
import { Button } from "./components/ui/button";
import type { Language } from "./content";
import { pagePath } from "./routes";
import { HuanucoReference, huanucoSummary } from "./ParticipantMaterials";

const copy = {
  es: {
    title: "El modelo: el Quipu de Huánuco",
    intro: "En 1549, un documento colonial registró los servicios que los chupaychos de Huánuco prestaban al Inca: cultivar, construir y tejer. El modelo propone que ese registro se organizó en dos bloques.",
    groups: ["Servicios estatales", "Servicios locales"],
    limit: "La hipótesis espera dos bloques de 2.000. La ficha no es simétrica: el tramo local suma 580, no 700. Busca estructuras comparables. No fuerces los datos a coincidir.",
    guide: "Leer la guía del modelo",
    inspect: "Qué buscar en los datos",
    variables: [
      ["Posición", "Conserva el orden de las cuerdas colgantes dentro de cada ficha. El ordinal y la distancia al punto de unión son medidas distintas; revisa los saltos o repeticiones antes de formar bloques."],
      ["Valor", "Suma los valores por bloque y compara sus proporciones con el total. Si falta un valor, indica que el bloque está incompleto: un campo vacío no es un cero."],
      ["Color", "Busca repeticiones y contrastes entre grupos de cuerdas. En la reconstrucción aparecen series de tres. Compara la secuencia de códigos sin suponer que un color equivale siempre a un servicio."],
    ],
    start: "Cómo empezar",
    steps: [
      ["Busca candidatos.", "Define qué contará como parecido antes de recorrer el corpus. Por ejemplo, busca dos bloques contiguos que sumen cerca de la mitad cada uno, con una subdivisión comparable."],
      ["Explica tu selección.", "Si eliges la segunda pregunta, muestra tus cinco mejores candidatos. Señala las cuerdas, los valores, el patrón de color y los datos faltantes que sustentan el orden."],
      ["Ponlo a prueba.", "Si tu hipótesis depende del orden, mezcla varias veces las cuerdas dentro de cada ficha, manteniendo juntas las características de cada cuerda. Aplica la misma regla a los datos reales y a cada mezcla. Compara las coincidencias y reporta también los casos que no pudiste evaluar."],
    ],
    takeaway: "Elige una pregunta principal. Una coincidencia es evidencia de una estructura compatible, no una traducción del quipu ni una prueba de que registraba lo mismo.",
    questions: "Ver las tres preguntas de las bases",
    downloads: "Ir a los datos y al LEEME",
  },
  en: {
    title: "The model: the Huánuco quipu",
    intro: "In 1549, a colonial document recorded the services the Chupaycho people of Huánuco performed for the Inca: farming, building and weaving. The model proposes that this record was organized in two blocks.",
    groups: ["State services", "Local services"],
    limit: "The hypothesis expects two blocks of 2,000. The record is not symmetrical: the local section’s middle subtotal is 580, not 700. Look for comparable structures. Do not force the data to match.",
    guide: "Read the guide to the model",
    inspect: "What to look for in the data",
    variables: [
      ["Position", "Keep pendant cords in their recorded order within each catalog record. The ordinal and attachment distance are distinct measurements. Check gaps or repeats before defining blocks."],
      ["Value", "Add up cord values by block and compare their shares of the total. If a value is missing, report the block as incomplete: a blank is not zero."],
      ["Color", "Look for repetition and contrast across groups of cords. The reconstruction includes sequences of three. Compare the order of the codes without assuming that a color always stands for the same service."],
    ],
    start: "How to get started",
    steps: [
      ["Find candidates.", "Define what counts as similar before searching the corpus. For example, look for two contiguous blocks that each add up to about half of the total, with comparable subdivisions."],
      ["Explain your selection.", "If you choose the second question, show your five strongest candidates. Point to the cords, values, color pattern and missing data that account for their ranking."],
      ["Test it.", "If your hypothesis depends on order, shuffle cords within each catalog record several times, keeping each cord’s attributes together. Apply the same rule to the real data and to each shuffle. Compare the matches and report cases you could not evaluate."],
    ],
    takeaway: "Choose one primary question. A match is evidence of a compatible structure, not a translation of the quipu or proof that it recorded the same thing.",
    questions: "See the three questions in the rules (Spanish)",
    downloads: "Go to the dataset and README",
  },
} as const;

export function ModelSection({ language, full = false }: { language: Language; full?: boolean }) {
  const t = copy[language];
  const rules = pagePath(language, "rules");
  const formatTotal = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, language === "es" ? "." : ",");
  return (
    <section id="modelo" className="model-section content-section" data-reveal aria-labelledby="model-title">
      <h2 id="model-title" className="model-title">{t.title}</h2>
      <p className="model-intro">{t.intro}</p>
      <ul className="model-groups" role="list">
        {huanucoSummary.map(({ parts, total }, index) => (
          <li key={t.groups[index]}>
            <h3>{t.groups[index]}</h3>
            <p className="model-equation"><span>{`(${parts[0]} + ${parts[1]}) + ${parts[2]}`}</span> <strong>{`= ${formatTotal(total)}`}</strong></p>
          </li>
        ))}
      </ul>
      <p className="model-note">{t.limit}</p>
      {full ? (
        <div className="model-guide">
          <HuanucoReference language={language} />
          <h3>{t.inspect}</h3>
          <dl>{t.variables.map(([term, text]) => <div key={term}><dt>{term}</dt><dd>{text}</dd></div>)}</dl>
          <h3>{t.start}</h3>
          <ol>{t.steps.map(([title, text]) => <li key={title}><strong>{title}</strong> {text}</li>)}</ol>
          <p>{t.takeaway}</p>
          <div className="model-actions">
            <Button asChild><a href="#recursos">{t.downloads}</a></Button>
            <a className="text-link" href="#seccion-3">{t.questions}<Arrow diagonal /></a>
          </div>
        </div>
      ) : (
        <p className="model-actions">
          <a className="text-link" href={`${rules}#modelo`}>{t.guide}<Arrow diagonal /></a>
        </p>
      )}
    </section>
  );
}
