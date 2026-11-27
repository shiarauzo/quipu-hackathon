import { content, registrationUrl } from "./content.ts";
import type { Language } from "./content.ts";
import { pagePath, pages } from "./routes.ts";
import type { Page } from "./routes.ts";
import { brandAssets } from "./brand-assets.ts";

export const siteUrl = "https://hackatonquipu.com";
export const socialImage = { width: 1200, height: 630, type: "image/jpeg" } as const;

export function pageUrl(language: Language, page: Page) {
  return `${siteUrl}${pagePath(language, page)}`;
}

export function buildSeo(language: Language, page: Page) {
  const es = language === "es";
  const home = page === "home";
  const rules = page === "rules";
  const url = pageUrl(language, page);
  const deck = page === "deck";
  const title = home
    ? (es ? "Historia inmersiva: Quipu Hackathon" : "Immersive history: Quipu Hackathon")
    : rules
      ? (es ? "Bases y reglas | Hackatón Global del Quipu 2026" : "Hackathon rules | Global Quipu Hackathon 2026")
      : deck
        ? (es ? "Kickoff | Hackatón Global del Quipu 2026" : "Kickoff | Global Quipu Hackathon 2026")
        : (es ? "Marca Quipu | Logos y recursos del hackatón" : "Quipu Brand | Hackathon logos and resources");
  const description = home
    ? (es
      ? "Participa en la Hackatón Global del Quipu, del 27 al 29 de noviembre de 2026 en Cusco y online. Equipos de 2 a 4. Inscripciones hasta el 25 de noviembre."
      : "Join the Global Quipu Hackathon, November 27–29, 2026, in Cusco or online. Explore quipus with archaeology, data and AI. Register by November 25.")
    : rules
      ? (es
         ? "Consulta las bases de la Hackatón Global del Quipu 2026: participación, equipos, entregables, evaluación, premios y cronograma del evento."
         : "Read the Spanish rules for the Global Quipu Hackathon 2026: eligibility, teams, submissions, evaluation, prizes and the event schedule.")
      : deck
        ? (es
          ? "Apertura de la Hackatón Global del Quipu, del 27 al 29 de noviembre de 2026 en el Instituto KHIPU, Cusco: qué construir, las preguntas y las bases."
          : "Opening slides for the Global Quipu Hackathon, 27 to 29 November 2026 at Instituto KHIPU in Cusco: what to build, the questions and the rules.")
        : (es
        ? "Descarga el símbolo, logo y nombre de Quipu en negro y blanco: SVG, PNG, JPG, AVIF y WebP. Incluye imágenes para compartir y la portada para Luma."
        : "Download the Quipu symbol, logo and wordmark in black and white: SVG, PNG, JPG, AVIF and WebP. Includes social images and the Luma cover.");
  const image = `${siteUrl}${brandAssets[language].og}.jpg`;
  const imageAlt = es
    ? "Quipu: Hackatón Global del Quipu, 27–29 de noviembre de 2026 en Cusco y online. Ilustración de cuerdas y logos de organizadores y KHIPUx."
    : "Quipu: Global Quipu Hackathon, November 27–29, 2026, in Cusco and online. Cord illustration, organizer logos and KHIPUx.";
  const locale = es ? "es_PE" : "en_US";
  const alternates = [
    { language: "es", url: pageUrl("es", page) },
    { language: "en", url: pageUrl("en", page) },
    { language: "x-default", url: pageUrl("es", page) },
  ];
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: "Quipu",
        url: `${siteUrl}/`,
        inLanguage: ["es", "en"],
      },
      {
        "@type": page === "brand" ? "CollectionPage" : "WebPage",
        "@id": `${url}#webpage`,
        url, name: title, description,
        inLanguage: es ? "es-PE" : "en",
        isPartOf: { "@id": `${siteUrl}/#website` },
        primaryImageOfPage: { "@type": "ImageObject", url: image, width: socialImage.width, height: socialImage.height },
        ...(home ? { mainEntity: { "@id": `${siteUrl}/#event` } } : {}),
      },
      ...(home ? [{
        "@type": "Event",
        "@id": `${siteUrl}/#event`,
        name: `${content[language].eventName} 2026`,
        description: content[language].challengeIntro,
        url,
        sameAs: registrationUrl,
        // Only the dates are published. Do not invent times, ticket fees or a stream URL.
        startDate: "2026-11-27",
        endDate: "2026-11-29",
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode: "https://schema.org/MixedEventAttendanceMode",
         image: [image, `${siteUrl}${brandAssets[language].luma}.png`],
        location: {
          "@type": "Place",
          name: "Instituto Superior Privado KHIPU",
          address: {
            "@type": "PostalAddress",
            streetAddress: "Calle Camino Real 1126, San Sebastián",
            addressLocality: "Cusco",
            addressRegion: "Cusco",
            addressCountry: "PE",
          },
        },
        organizer: [
          { "@type": "Organization", name: "Inkalab", url: "https://inkalab.org/" },
          { "@type": "Organization", name: "Proyecto Quipu" },
          { "@type": "Organization", name: "Instituto KHIPU", url: "https://khipu.edu.pe/" },
          { "@type": "Organization", name: "Arandano", url: "https://arandano.org/" },
        ],
        sponsor: { "@type": "Organization", name: "KHIPUx", url: "https://khipu.ai/khipux/" },
      }] : []),
    ],
  };
  return { title, description, url, image, imageAlt, locale, alternates, structuredData, language };
}

type Seo = ReturnType<typeof buildSeo>;

function metaTags(seo: Seo) {
  return [
    ["name", "description", seo.description],
    ["name", "robots", "index, follow, max-image-preview:large"],
    ["property", "og:type", "website"],
    ["property", "og:site_name", "Quipu"],
    ["property", "og:title", seo.title],
    ["property", "og:description", seo.description],
    ["property", "og:url", seo.url],
    ["property", "og:locale", seo.locale],
    ["property", "og:locale:alternate", seo.language === "es" ? "en_US" : "es_PE"],
    ["property", "og:image", seo.image],
    ["property", "og:image:secure_url", seo.image],
    ["property", "og:image:type", socialImage.type],
    ["property", "og:image:width", String(socialImage.width)],
    ["property", "og:image:height", String(socialImage.height)],
    ["property", "og:image:alt", seo.imageAlt],
    ["name", "twitter:card", "summary_large_image"],
    ["name", "twitter:title", seo.title],
    ["name", "twitter:description", seo.description],
    ["name", "twitter:image", seo.image],
    ["name", "twitter:image:alt", seo.imageAlt],
  ] as const;
}

function escapeHtml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function serializeJson(value: unknown) {
  return JSON.stringify(value).replaceAll("<", "\\u003c");
}

export function renderSeoHead(seo: Seo) {
  return [
    `<title>${escapeHtml(seo.title)}</title>`,
    ...metaTags(seo).map(([attribute, key, value]) => `<meta ${attribute}="${key}" content="${escapeHtml(value)}" />`),
    `<link rel="canonical" href="${seo.url}" />`,
    ...seo.alternates.map(alt => `<link rel="alternate" hreflang="${alt.language}" href="${alt.url}" data-seo-alternate />`),
    `<script type="application/ld+json" id="structured-data">${serializeJson(seo.structuredData)}</script>`,
  ].join("\n");
}

export function applySeo(seo: Seo, doc: Document) {
  doc.documentElement.lang = seo.language;
  doc.title = seo.title;
  for (const [attribute, key, value] of metaTags(seo)) {
    let element = doc.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
    if (!element) {
      element = doc.createElement("meta");
      element.setAttribute(attribute, key);
      doc.head.append(element);
    }
    element.content = value;
  }
  let canonical = doc.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = doc.createElement("link");
    canonical.rel = "canonical";
    doc.head.append(canonical);
  }
  canonical.href = seo.url;
  doc.head.querySelectorAll("link[data-seo-alternate]").forEach(link => link.remove());
  for (const alternate of seo.alternates) {
    const link = doc.createElement("link");
    link.rel = "alternate";
    link.hreflang = alternate.language;
    link.href = alternate.url;
    link.setAttribute("data-seo-alternate", "");
    doc.head.append(link);
  }
  let json = doc.getElementById("structured-data");
  if (!json) {
    json = doc.createElement("script");
    json.setAttribute("type", "application/ld+json");
    json.id = "structured-data";
    doc.head.append(json);
  }
  json.textContent = serializeJson(seo.structuredData);
}

export function renderSitemap() {
  const entries = pages.flatMap(page => (["es", "en"] as const).map(language => {
    const seo = buildSeo(language, page);
    return `<url><loc>${seo.url}</loc>${seo.alternates.map(alt => `<xhtml:link rel="alternate" hreflang="${alt.language}" href="${alt.url}" />`).join("")}</url>`;
  }));
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join("\n")}\n</urlset>\n`;
}
