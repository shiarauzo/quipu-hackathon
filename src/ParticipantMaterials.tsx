import referenceCsv from "../public/recursos/huanuco-QU10001.csv?raw";
import { Arrow } from "./Brand";
import type { Language } from "./content";
import { parseHuanucoCords, summarizeHuanucoCords } from "./huanuco";

const cords = parseHuanucoCords(referenceCsv);
export const huanucoSummary = summarizeHuanucoCords(cords);
const references = [
  { name: "Khipu Field Guide", href: "https://www.khipufieldguide.com/databook/excel_khipus/", es: "Fichas en Excel por quipu.", en: "Excel records for individual quipus." },
  { name: "Ascher Databooks · Cornell", href: "https://courses.cit.cornell.edu/quipu/", es: "Descripciones originales, códigos y fotografías.", en: "Original descriptions, codes and photographs." },
  { name: "Khipu Database Project · Harvard", href: "https://web.archive.org/web/20200205073605/http:/khipukamayuq.fas.harvard.edu/Khipu-Data-Tables.html", es: "Archivo histórico de fichas de Urton y colaboradores.", en: "Archived records by Urton and colleagues." },
  { name: "Open Khipu Repository · Issue #1", href: "https://github.com/khipulab/open-khipu-repository/issues/1", es: "Discusión sobre registros históricos recuperados y mediciones alternativas. No es otra versión de los datos del reto.", en: "Discussion of recovered historical records and alternate measurements. Not another release of the challenge dataset." },
] as const;

export function HuanucoReference({ language }: { language: Language }) {
  const es = language === "es";
  const groups = es
    ? { estatal: "Estatal", local: "Tramo local", fuera_del_resumen: "No contado en la comparación" }
    : { estatal: "State", local: "Local section", fuera_del_resumen: "Not counted in the comparison" };
  return (
    <div id="ficha-huanuco" className="participant-material">
      <h3>{es ? "Ficha de referencia · QU10001" : "Reference record · QU10001"}</h3>
      <p>{es
        ? "Esta ficha corresponde a la reproducción moderna de Huánuco; no es un candidato del corpus arqueológico. La tabla conserva los valores y los códigos de color Ascher de la ficha, incluidas las subsidiarias 3.1 y 4.1. La última columna señala los tramos que se comparan con el esquema de arriba."
        : "This is the modern Huánuco reconstruction, not a candidate from the archaeological dataset. The table preserves the record’s values and Ascher color codes, including subsidiary cords 3.1 and 4.1. The last column marks the sections compared with the diagram above."}</p>
      <a className="text-link" href="/recursos/huanuco-QU10001.csv" download>{es ? "Descargar ficha de Huánuco (CSV)" : "Download the Huánuco record (CSV)"}<Arrow diagonal /></a>
      <details className="participant-details">
        <summary>{es ? "Ver la ficha cuerda por cuerda" : "View the cord-by-cord record"}</summary>
        <table>
          <thead><tr>
            {(es ? ["Cuerda", "Color Ascher", "Valor", "Tramo"] : ["Cord", "Ascher color", "Value", "Section"]).map(label => <th key={label} scope="col">{label}</th>)}
          </tr></thead>
          <tbody>{cords.map(({ id, color, value, group }) => (
            <tr key={id}><th scope="row">{id}</th><td>{color}</td><td>{value}</td><td>{groups[group]}</td></tr>
          ))}</tbody>
        </table>
      </details>
      <p>{es
        ? "El esquema de arriba agrupa las cuerdas 1–2, 3–6 y 25 en el tramo estatal, y las cuerdas 7–12, 13–21 y 26 en el tramo local. Las demás filas se conservan en la ficha, pero no entran en esas sumas."
        : "The diagram above groups cords 1–2, 3–6 and 25 in the state section, and cords 7–12, 13–21 and 26 in the local section. The remaining rows are preserved in the record but not included in those sums."}</p>
      <p>{es
        ? "El 4.000 es una referencia administrativa: cuatro waranqas (agrupaciones nominales de mil unidades domésticas), dos a cada lado del Huallaga. Esa división geográfica no equivale a la separación entre servicios estatales y locales de la reconstrucción."
        : "The 4,000 figure is an administrative reference: four waranqas (nominal groupings of one thousand households), two on each side of the Huallaga River. That geographic division is not the same as the reconstruction’s split between state and local services."}</p>
      <ul className="participant-references">
        <li><a href="https://worldhistorycommons.org/report-general-inspection-chupaychu#doc-text">{es ? "Extracto de la visita de 1549 (en inglés)" : "Excerpt from the 1549 report"}</a></li>
        <li><a href="https://www.chungara.cl/Vols/1983/Vol10/La_mit%27a_al_Tawaitinsuyu.pdf">{es ? "John V. Murra: estudio de la mit’a y las waranqas (PDF)" : "John V. Murra: study of mit’a and the waranqas (PDF, in Spanish)"}</a></li>
      </ul>
    </div>
  );
}

const firstQuery = `SELECT posicion, color, valor, estado_valor
FROM reto_color_valor_posicion
WHERE codigo_qu = 'QU0291'
  AND codigo_kh = 'KH0304'
ORDER BY posicion, cuerda_uid
LIMIT 8;`;

export function DataQuickstart({ language }: { language: Language }) {
  const es = language === "es";
  return (
    <div id="empezar" className="participant-material">
      <h3>{es ? "Tu primera consulta" : "Your first query"}</h3>
      <p>{es
        ? "Abre el CSV o SQLite, no necesitas ambos. En el CSV, filtra QU0291 / KH0304 y ordena por posicion y cuerda_uid. En SQLite, ejecuta esta consulta para ver las primeras ocho cuerdas de la ficha de Puruchuco."
        : "Open the CSV or SQLite file; you don’t need both. In the CSV, filter for QU0291 / KH0304 and sort by posicion and cuerda_uid. In SQLite, run this query to see the first eight cords in the Puruchuco record."}</p>
      <pre className="participant-query" tabIndex={0} aria-label={es ? "Consulta de ejemplo en SQLite" : "Sample SQLite query"}><code>{firstQuery}</code></pre>
      <p>{es
        ? "La primera cuerda tiene valor 1. La segunda tiene valor vacío y el estado sin_nudos_registrados: no la cuentes como cero. Conserva el orden dentro de cada ficha KH; no unas varias fichas como si fueran una sola secuencia. Usa posicion_cm solo si necesitas la distancia física."
        : "The first cord has value 1. The second is blank with status sin_nudos_registrados (no recorded knots): don’t count it as zero. Preserve order within each KH record; don’t join separate records into one physical sequence. Use posicion_cm only when you need physical distance."}</p>
      <p>{es
        ? "En tu demo, muestra qué evaluaste, qué coincidió y qué no pudiste evaluar. Esta ficha sirve para aprender a leer los datos; aquí no se presenta como una coincidencia con Huánuco."
        : "In your demo, show what you evaluated, what matched and what you could not evaluate. This record is for learning how to read the data; it is not presented here as a match for Huánuco."}</p>
      <h3>{es ? "Referencias complementarias" : "Further reference"}</h3>
      <p>{es
        ? "Úsalas para consultar una ficha o contrastar un registro. Para comparar resultados del reto, empieza con el corpus oficial de arriba."
        : "Use these to look up or cross-check a record. For comparable challenge results, start with the official dataset above."}</p>
      <ul className="participant-references">
        {references.map(ref => <li key={ref.name}><a href={ref.href}>{ref.name}</a> · {ref[language]}</li>)}
      </ul>
    </div>
  );
}
