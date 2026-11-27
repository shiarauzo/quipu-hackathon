import document from "virtual:rules-document";
import type { Language } from "./content";
import { pagePath } from "./routes";
import { Arrow } from "./Brand";
import { ResourcesSection } from "./ResourcesSection";
import { ModelSection } from "./ModelSection";
import { ProjectExamples } from "./ProjectExamples";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./components/ui/accordion";

function Contents({ language }: { language: Language }) {
  return (
    <nav aria-label={language === "es" ? "Índice de las bases" : "Rules contents"}>
      <ol>
        <li><a href="#modelo">{language === "es" ? "El modelo de Huánuco" : "The Huánuco model"}</a></li>
        <li><a href="#ejemplos">{language === "es" ? "Ejemplos de proyectos" : "Project examples"}</a></li>
        <li><a href="#recursos">{language === "es" ? "Recursos" : "Resources"}</a></li>
        {document.sections.map(section => (
          <li key={section.id} lang="es">
            <a href={`#${section.id}`}>
              <span>{section.title}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function RulesPage({ language }: { language: Language }) {
  const es = language === "es";
  return (
    <main id="main" className="rules-page">
      <header className="rules-heading">
        <h1>{es ? "Bases y reglas" : "Hackathon rules"}</h1>
        <p className="rules-tagline" lang="es">{document.tagline}</p>
        <div className="rules-document-meta">
          <a className="text-link" href="/bases-y-reglas.md" download>
            {es ? "Descargar las bases" : "Download the Spanish rules"}<Arrow diagonal />
          </a>
          <a className="text-link" href="#modelo">{es ? "Ir a la guía del modelo" : "Go to the guide to the model"}<Arrow diagonal /></a>
        </div>
        {!es && <p className="rules-source-note">The model guide is in English. The official rules are reproduced below in Spanish.</p>}
      </header>
      <ModelSection language={language} full />
      <ProjectExamples language={language} onRulesPage />
      <Accordion type="single" collapsible className="rules-contents-mobile">
        <AccordionItem value="contents"><AccordionTrigger>{es ? "En esta página" : "On this page"}</AccordionTrigger><AccordionContent><Contents language={language} /></AccordionContent></AccordionItem>
      </Accordion>
      <div className="rules-layout">
        <aside className="rules-contents">
          <p className="contents-label">{es ? "En esta página" : "On this page"}</p>
          <Contents language={language} />
        </aside>
        <article className="rules-document" lang="es" aria-label="Documento de bases y reglas" dangerouslySetInnerHTML={{ __html: document.html }} />
      </div>
      <ResourcesSection language={language} onRulesPage />
      <footer className="rules-footer">
        <a className="text-link" href={pagePath(language, "home")}>{es ? "Volver al inicio" : "Back to home"}<Arrow /></a>
      </footer>
    </main>
  );
}
