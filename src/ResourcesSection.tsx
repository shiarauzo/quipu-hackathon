import { Arrow } from "./Brand";
import type { Language } from "./content";
import { pagePath } from "./routes";
import { DataQuickstart } from "./ParticipantMaterials";
import { CsvSketch, SqliteSketch } from "./ResourcesSketch";

const directory = "/recursos";
const sourceUrl = "https://doi.org/10.5281/zenodo.18025748";

export function ResourcesSection({ language, onRulesPage = false }: { language: Language; onRulesPage?: boolean }) {
  const es = language === "es";
  const dataRules = `${onRulesPage ? "" : pagePath(language, "rules")}#seccion-8`;
  return (
    <section id="recursos" className="resources-section content-section" data-reveal aria-labelledby="resources-title">
      <h2 id="resources-title" className="resources-title">{es ? "Recursos" : "Resources"}</h2>
      <p className="resources-intro">{es ? "37 526 cuerdas colgantes. Color, valor y posición." : "37,526 pendant cords. Color, value and position."}</p>
      <article className="notebook-spread">
        <div className="notebook-notes">
          <h3>CSV</h3>
          <p>{es ? "Una fila por cuerda colgante. Una tabla de texto, lista para Excel, Python o R." : "One row per pendant cord. A text table, ready for Excel, Python or R."}</p>
          <a className="text-link" href={`${directory}/quipus_hackathon_csv.zip`} download>
            {es ? "Descargar ZIP" : "Download ZIP"}<Arrow diagonal />
          </a>
        </div>
        <CsvSketch es={es} />
      </article>
      <article className="notebook-spread">
        <div className="notebook-notes">
          <h3>SQLite</h3>
          <p>{es ? "Las mismas filas, con inventario, nudos y consultas. Un archivo. Sin servidor." : "The same rows, with inventory, knots and queries. One file. No server."}</p>
          <a className="text-link" href={`${directory}/quipus_hackathon_sqlite.zip`} download>
            {es ? "Descargar ZIP" : "Download ZIP"}<Arrow diagonal />
          </a>
        </div>
        <SqliteSketch es={es} />
      </article>
      <p className="resources-note">{es ? "Fuente: " : "Source: "}<a href={sourceUrl}>Open Khipu Repository 2.1.0</a>{es ? ". El uso se rige por " : ". Use is subject to "}<a href={dataRules}>{es ? "la sección 8 de las bases" : "section 8 of the rules (in Spanish)"}</a>.</p>
      <p className="resources-actions">
        <a className="text-link" href={`${directory}/LEEME.txt`} hrefLang="es" download>{es ? "LEEME" : "Spanish README"}<Arrow diagonal /></a>
        <a className="text-link" href={`${directory}/LICENSE-OKR.txt`} hrefLang="en" download>{es ? "Licencia" : "License"}<Arrow diagonal /></a>
        {onRulesPage ? null : <a className="text-link" href={`${pagePath(language, "rules")}#empezar`}>{es ? "Consulta de ejemplo" : "Sample query"}<Arrow diagonal /></a>}
      </p>
      {onRulesPage ? <DataQuickstart language={language} /> : null}
    </section>
  );
}
