import { useEffect, useRef, useState } from "react";
import { CuscoMap } from "./CuscoMap";
import { Partners } from "./Partners";
import { BrandPage } from "./BrandPage";
import { content, registrationUrl } from "./content";
import type { Language } from "./content";
import { languageFromPathname } from "./language";
import { Countdown } from "./Countdown";
import { InkFrame } from "./Ink";
import { applySeo, buildSeo } from "./seo";
import { RulesPage } from "./RulesPage";
import { pageFromPathname, pagePath } from "./routes";
import type { Page } from "./routes";
import { SiteHeader } from "./SiteChrome";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./components/ui/accordion";
import { DatesSection } from "./EventSections";
import { Deck } from "./Deck";
import peopleRow from "./people-row.svg?raw";

const introCopy = {
  es: {
    title: "Hackathon del quipu",
    kicker: "Hackathon del",
    organizedBy: "Organizado por",
    date: "27 al 29 de noviembre",
  },
  en: {
    title: "Quipu hackathon",
    kicker: "hackathon",
    organizedBy: "Organized by",
    date: "27 to 29 November",
  },
} as const;

const quipuCordColors = ["clay", "ochre", "blue", "green", "violet"] as const;

function IntroTitle({ language }: { language: Language }) {
  const intro = introCopy[language];
  const word = "quipu";
  const kickerChars = Array.from(intro.kicker);
  const kickerLast = kickerChars.length - 1;
  return (
    <h1 id="intro-title" className="reading-title intro-title" aria-label={intro.title}>
      <span className="intro-title-kicker" aria-hidden="true">
        {kickerChars.map((char, index) => {
          const pair = Math.min(index, kickerLast - index);
          return (
            <span
              key={`kicker-${char}-${index}`}
              className={char === " " ? "glyph glyph-space" : "glyph"}
              style={{ animationDelay: `${80 + pair * 48}ms` }}
            >
              {char === " " ? "\u00A0" : char}
            </span>
          );
        })}
      </span>
      <span className="intro-title-quipu" aria-hidden="true">
        {Array.from(word).map((char, index) => (
          <span
            key={`quipu-${char}-${index}`}
            className={`glyph glyph-${quipuCordColors[index]}`}
            style={{ animationDelay: `${220 + index * 56}ms` }}
          >
            {char}
          </span>
        ))}
      </span>
    </h1>
  );
}

function LetterReveal({
  text,
  tag: Tag = "h1",
  className,
  delayMs = 0,
  id,
}: {
  text: string;
  tag?: "h1" | "h2" | "p";
  className?: string;
  delayMs?: number;
  id?: string;
}) {
  const chars = Array.from(text);
  const last = chars.length - 1;
  return (
    <Tag id={id} className={className} aria-label={text}>
      {chars.map((char, index) => {
        const pair = Math.min(index, last - index);
        return (
          <span
            key={`${char}-${index}`}
            className={char === " " ? "glyph glyph-space" : "glyph"}
            style={{ animationDelay: `${delayMs + pair * 48}ms` }}
            aria-hidden="true"
          >
            {char === " " ? "\u00A0" : char}
          </span>
        );
      })}
    </Tag>
  );
}

const readings = {
  es: [
    {
      cords: null as number[] | null,
      kicker: "Preguntas",
      title: "Tres preguntas.",
      questions: [
        { mark: "01", name: "Patrones", lines: ["¿Qué quipus del corpus presentan patrones estructurales,", "numéricos y cromáticos compatibles con el modelo etnohistórico?"] },
        { mark: "02", name: "Cinco quipus", lines: ["¿Cuáles son los cinco quipus arqueológicos del corpus que mejor representan", "el género del modelo etnohistórico y qué evidencias sustentan su selección?"] },
        { mark: "03", name: "Evidencia", lines: ["¿Cómo demostrar que las correspondencias identificadas", "responden a una regularidad verificable y no a una coincidencia?"] },
      ],
    },
    {
      cords: null as number[] | null,
      kicker: "El encuentro",
      title: "Cusco, y online.",
      lines: [
        "Instituto KHIPU, San Sebastián.",
        "Camino Real 1126.",
      ],
    },
  ],
  en: [
    {
      cords: null as number[] | null,
      kicker: "Questions",
      title: "Three questions.",
      questions: [
        { mark: "01", name: "Patterns", lines: ["Which quipus in the corpus show structural, numerical", "and color patterns compatible with the ethnohistorical model?"] },
        { mark: "02", name: "Five quipus", lines: ["Which five archaeological quipus best represent the genre of the ethnohistorical model,", "and what evidence supports their selection?"] },
        { mark: "03", name: "Evidence", lines: ["How can we demonstrate that the correspondences", "reflect a verifiable regularity rather than coincidence?"] },
      ],
    },
    {
      cords: null as number[] | null,
      kicker: "The gathering",
      title: "Cusco, and online.",
      lines: [
        "Instituto KHIPU, San Sebastián.",
        "Camino Real 1126.",
      ],
    },
  ],
} as const;

const chromeCopy = {
  es: { join: "Unirse", rules: "Bases de la hackathon", prizes: "Premios" },
  en: { join: "Join", rules: "Hackathon rules", prizes: "Prizes" },
};

const prizeFloor = 4500;
const prizeTotal = 4800;

function PrizeTotal({ language }: { language: Language }) {
  const [value, setValue] = useState(() => {
    if (typeof window === "undefined") return prizeFloor;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? prizeTotal : prizeFloor;
  });
  const rootRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setValue(prizeTotal);
      return;
    }
    let frame = 0;
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      setValue(prizeFloor);
      const holdMs = 700;
      const stepMs = 18;
      const t0 = performance.now();
      let shown = prizeFloor;
      const tick = (now: number) => {
        const elapsed = now - t0;
        const next = elapsed < holdMs
          ? prizeFloor
          : Math.min(prizeTotal, prizeFloor + Math.floor((elapsed - holdMs) / stepMs));
        if (next !== shown) {
          shown = next;
          setValue(next);
        }
        if (next < prizeTotal) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) start();
    }, { threshold: 0.4 });
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  const es = language === "es";
  return (
    <h2
      id="reading-prizes"
      className="prize-total"
      ref={rootRef}
      aria-label={es ? "Premios hasta 4800 soles en total, réplicas de quipus y publicaciones" : "Prizes up to 4800 soles in total, quipu replicas and publications"}
    >
      <span className="prizes-kicker">{es ? "Premios hasta" : "Prizes up to"}</span>
      <span className="prize-total-figure" aria-hidden="true">{value.toLocaleString("en-US")}</span>
      <span className="prize-total-unit">{es ? "soles en total, réplicas de quipus y publicaciones" : "soles in total, quipu replicas and publications"}</span>
    </h2>
  );
}

function initialLanguage(): Language {
  return typeof window === "undefined" ? "es" : languageFromPathname(window.location.pathname);
}

export function App({ initialLocale, initialPage }: { initialLocale?: Language; initialPage?: Page }) {
  const [language, setLanguage] = useState<Language>(() => initialLocale ?? initialLanguage());
  const [page, setPage] = useState<Page>(() => initialPage ?? (typeof window !== "undefined" ? pageFromPathname(window.location.pathname) : "home"));
  const [meetWritten, setMeetWritten] = useState(false);
  const [questionCount, setQuestionCount] = useState(1);
  const readerRef = useRef<HTMLDivElement>(null);
  const questionsRef = useRef<HTMLElement>(null);
  const introRef = useRef<HTMLElement>(null);
  const mapRef = useRef<HTMLElement>(null);
  const t = content[language];
  const copy = chromeCopy[language];
  const chapters = readings[language];
  const questionsChapter = chapters.find(chapter => "questions" in chapter);
  const meetChapter = chapters.find(chapter => "lines" in chapter);
  const intro = introCopy[language];
  const isBrand = page === "brand";
  const isHome = page === "home";
  const rulesUrl = pagePath(language, "rules");

  useEffect(() => {
    document.documentElement.dataset.theme = "light";
    const handlePop = () => {
      setLanguage(initialLanguage());
      setPage(pageFromPathname(window.location.pathname));
    };
    window.addEventListener("popstate", handlePop);
    return () => window.removeEventListener("popstate", handlePop);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    document.documentElement.classList.toggle("is-snapping", isHome);
    return () => document.documentElement.classList.remove("is-snapping");
  }, [isHome]);

  useEffect(() => {
    if (!isHome) return;
    const nodes = [...document.querySelectorAll<HTMLElement>(".snap-section")];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      for (const node of nodes) node.classList.add("is-in");
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        entry.target.classList.toggle("is-in", entry.isIntersecting && entry.intersectionRatio >= 0.55);
      }
    }, { threshold: [0.55] });
    for (const node of nodes) observer.observe(node);
    return () => observer.disconnect();
  }, [isHome, language]);

  useEffect(() => {
    applySeo(buildSeo(language, page), document);
  }, [language, page]);

  useEffect(() => {
    const nodes = [...document.querySelectorAll<HTMLElement>("[data-reveal]")];
    if (nodes.length === 0) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      for (const node of nodes) node.classList.add("is-shown");
      return;
    }
    const observer = new IntersectionObserver((entries, watched) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-shown");
        watched.unobserve(entry.target);
      }
    }, { threshold: 0, rootMargin: "0px 0px -18% 0px" });
    for (const node of nodes) observer.observe(node);
    return () => observer.disconnect();
  }, [language, page]);

  useEffect(() => {
    if (!isHome) return;
    const root = readerRef.current;
    if (!root) return;
    const track = root.querySelector<HTMLElement>("[data-scene='cusco']");
    if (!track) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let running = true;
    let lastWritten: boolean | null = null;

    const pick = () => {
      const map = mapRef.current;
      if (map) {
        const box = track.getBoundingClientRect();
        const view = window.innerHeight;
        const start = view;
        const end = view - track.offsetHeight;
        const progress = Math.max(0, Math.min(1, (start - box.top) / Math.max(1, start - end)));
        const drawn = reduced ? 1 : 1 - (1 - progress) ** 1.55;
        const written = reduced || drawn >= 0.84;
        map.style.setProperty("--draw", drawn.toFixed(4));
        map.classList.toggle("is-written", written);
        if (lastWritten !== written) {
          lastWritten = written;
          setMeetWritten(written);
        }
      }

      const questionsEl = questionsRef.current;
      if (questionsEl) {
        const next = reduced
          ? 3
          : Math.min(3, 1 + Math.floor(Math.min(1, Math.max(0, -questionsEl.getBoundingClientRect().top / Math.max(1, questionsEl.offsetHeight - window.innerHeight))) * 2.999));
        setQuestionCount(current => current === next ? current : next);
      }

      const introEl = introRef.current;
      if (introEl) {
        const leave = Math.max(0, Math.min(1, -introEl.getBoundingClientRect().top / Math.max(introEl.offsetHeight * 0.42, 1)));
        if (reduced) {
          introEl.style.filter = "none";
          introEl.style.opacity = "1";
        } else {
          introEl.style.filter = `blur(${(leave * 11).toFixed(2)}px)`;
          introEl.style.opacity = (1 - leave * 0.9).toFixed(3);
        }
      }
    };

    const tick = () => {
      pick();
      if (running) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => {
      running = false;
      cancelAnimationFrame(frame);
    };
  }, [isHome, language]);

  if (page === "deck") {
    return (
      <>
        <a href="#main" className="skip-link">{t.skip}</a>
        <Deck language={language} />
      </>
    );
  }

  return (
    <>
      <a href="#main" className="skip-link">{t.skip}</a>
      {isBrand ? (
        <div className="frame inner-page-frame"><InkFrame /><div className="plate">
          <SiteHeader language={language} page={page} />
          <BrandPage language={language} />
        </div></div>
      ) : page === "rules" ? (
        <div className="frame inner-page-frame"><InkFrame /><div className="plate">
          <SiteHeader language={language} page={page} />
          <RulesPage language={language} />
        </div></div>
      ) : (
        <main id="main">
          <div className="frame">
          <InkFrame />
          <article className="plate">
            <SiteHeader language={language} page={page} />
            <section className="snap-section snap-stop intro-screen">
              <header className="intro" ref={introRef} key={language}>
                <p className="intro-date">{intro.date}</p>
                <IntroTitle language={language} />
                <div className="intro-credit-line">
                  <p className="intro-byline">{intro.organizedBy}</p>
                  <a
                    className="intro-credit"
                    href="https://khipu.edu.pe/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src="/partners/khipu-logo.webp"
                      alt={language === "es" ? "KHIPU, licenciado por Minedu" : "KHIPU, licensed by Minedu"}
                    />
                  </a>
                </div>
                <div className="hero-actions">
                  <a className="button button-primary" href={registrationUrl} target="_blank" rel="noopener noreferrer">{copy.join}</a>
                  <a className="button button-secondary" href={rulesUrl}>{copy.rules}</a>
                </div>
              </header>
            </section>

            <section className="snap-section snap-stop about-screen" aria-labelledby="about-title">
              <img
                className="about-wall"
                src="/muro-inca.svg"
                alt=""
                width={1949}
                height={807}
              />
              <div className="snap-reveal about-copy">
                <h2 id="about-title">{language === "es" ? "De qué va" : "What it is"}</h2>
                <p>
                  {language === "es"
                    ? "Una hackathon que busca reunir arqueólogos, historiadores y programadores para revelar los secretos de los quipus peruanos."
                    : "A hackathon that brings archaeologists, historians and programmers together to reveal the secrets of Peruvian quipus."}
                </p>
              </div>
            </section>

            {questionsChapter && "questions" in questionsChapter ? (
              <section id="tracks" className="question-run" ref={questionsRef} aria-labelledby="reading-0">
                <div className="question-stage">
                  <div className="question-stack">
                    {questionsChapter.questions.map((question, index) => (
                      <article key={question.mark} className={`question-slot${index < questionCount ? " is-shown" : ""}`}>
                        <div className="question-slot-inner">
                          <div className="question-item">
                            <p className="question-index" id={index === 0 ? "reading-0" : undefined}>{question.mark}</p>
                            <p className="question-name">{question.name}</p>
                            <p className="question-label">{language === "es" ? "Pregunta" : "Question"}</p>
                            <p className="question-body">
                              <span className="question-line">{question.lines[0]}</span>
                              <span className="question-line">{question.lines[1]}</span>
                            </p>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
                <div className="question-steps" aria-hidden="true">
                  <div className="question-step" />
                  <div className="question-step" />
                  <div className="question-step" />
                </div>
              </section>
            ) : null}

            <section className="snap-section snap-stop team-screen" aria-label={language === "es" ? "Equipos" : "Teams"}>
              <div className="snap-reveal team-copy">
                <div className="people-viewport" role="img" aria-label={language === "es" ? "Estudiantes en fila" : "Students in a row"}>
                  <div className="people-track" dangerouslySetInnerHTML={{ __html: peopleRow }} />
                </div>
                <p className="team-size">{language === "es" ? "De 2 a 4 personas por equipo." : "2 to 4 people per team."}</p>
                <p className="team-total"><span>35</span> {language === "es" ? "equipos" : "teams"}</p>
              </div>
            </section>

            <Countdown language={language} />

            <div className="chronicle" ref={readerRef}>
              <section className="snap-section meet-screen" data-scene="cusco" aria-labelledby="reading-meet">
                <div className="cusco-pair is-on snap-reveal">
                  {meetChapter && "lines" in meetChapter ? (
                    <div className={`reading-card reading-card-meet${meetWritten ? " is-shown" : ""}`}>
                      <p className="reading-kicker">{meetChapter.kicker}</p>
                      <LetterReveal
                        tag="h2"
                        text={meetChapter.title}
                        id="reading-meet"
                        className="reading-title reading-title-meet"
                      />
                      <div className="meet-lines">
                        {meetChapter.lines.map(line => (
                          <p key={line}>{line}</p>
                        ))}
                      </div>
                    </div>
                  ) : null}
                  <figure
                    className="cusco-map"
                    ref={mapRef}
                    aria-label={language === "es" ? "Mapa de Cusco. Datos: Esri, OpenStreetMap" : "Map of Cusco. Data: Esri, OpenStreetMap"}
                  >
                    <CuscoMap language={language} />
                  </figure>
                </div>
              </section>
            </div>

            <section id="premios" className="snap-section prizes" data-reveal aria-labelledby="reading-prizes">
              <PrizeTotal language={language} />
              <div className="prize-cards">
                {t.prizes.map(prize => (
                  <article className="prize-card" key={prize.place}>
                    <p className="prize-place">{prize.place}</p>
                    <p className="prize-amount">
                      <span className="prize-currency">S/</span>
                      <span className="prize-figure">{prize.amount}</span>
                    </p>
                    <p className="prize-extra">{prize.extra}</p>
                  </article>
                ))}
              </div>
            </section>
          </article>

          <div className="afterword">
            <DatesSection language={language} />
            <section id="faq" className="faq-section content-section" data-reveal aria-labelledby="faq-title">
              <div className="section-heading">
                <h2 id="faq-title">{t.detailsTitle}</h2>
              </div>
              <Accordion type="single" collapsible className="faq-list">
                {t.faq.map((item, index) => (
                  <AccordionItem key={item.q} value={`faq-${index}`}>
                    <AccordionTrigger>{item.q}</AccordionTrigger>
                    <AccordionContent><p>{item.a}</p></AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
              <noscript>
                <div className="faq-static">{t.faq.map(item => <div key={item.q}><h3>{item.q}</h3><p>{item.a}</p></div>)}</div>
              </noscript>
            </section>
            <Partners language={language} />
            <p className="site-credit">
              {language === "es" ? "Diseñado con amor" : "Designed with love"}
              <svg className="site-credit-heart" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M8 13.2 2.4 7.8a3.1 3.1 0 0 1 4.4-4.4L8 4.6l1.2-1.2a3.1 3.1 0 0 1 4.4 4.4L8 13.2Z" />
              </svg>
              {language === "es" ? "por " : "by "}
              <a href="https://www.linkedin.com/in/shiara-arauzo/" target="_blank" rel="noopener noreferrer">Shiara</a>
            </p>
          </div>
          </div>
        </main>
      )}
    </>
  );
}
