import type { Language } from "./content";
import { content } from "./content";

const organizers = [
  {
    href: "https://inkalab.org/",
    className: "partner-inkalab",
    src: "/partners/inkalab-logo.webp",
    alt: "Inkalab, Laboratorio de Innovación y Calidad",
  },
  {
    href: null,
    className: "partner-proyecto",
    src: "/partners/proyecto-quipu-logo.webp",
    alt: "Proyecto Quipu",
  },
  {
    href: "https://khipu.edu.pe/",
    className: "partner-khipu",
    src: "/partners/khipu-logo.webp",
    alt: "Instituto KHIPU",
  },
  {
    href: "https://arandano.org/",
    className: "partner-arandano",
    src: "/partners/arandano-ink.svg",
    alt: "Arandano",
  },
] as const;

function OrganizerMark({
  href,
  className,
  src,
  alt,
  decorative,
}: (typeof organizers)[number] & { decorative?: boolean }) {
  const image = <img src={src} alt={decorative ? "" : alt} loading="lazy" />;
  if (href) {
    return (
      <a
        className={`partner-logo ${className}`}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={decorative ? -1 : undefined}
        aria-hidden={decorative || undefined}
      >
        {image}
      </a>
    );
  }
  return (
    <div className={`partner-logo ${className}`} aria-hidden={decorative || undefined}>
      {image}
    </div>
  );
}

export function Partners({ language }: { language: Language }) {
  const t = content[language];

  return (
    <section className="partners-section" data-reveal aria-label={t.partnersLabel}>
      <div className="organizers">
        <h2>{t.organizers}</h2>
        <div className="organizer-carousel">
          <div className="organizer-track">
            <div className="organizer-set">
              {organizers.map(partner => (
                <OrganizerMark key={partner.alt} {...partner} />
              ))}
            </div>
            <div className="organizer-set" aria-hidden="true">
              {organizers.map(partner => (
                <OrganizerMark key={`${partner.alt}-loop`} {...partner} decorative />
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="supporters">
        <p className="supporters-kicker">{t.supportedBy}</p>
        <a className="partner-logo partner-khipux" href="https://khipu.ai/khipux/" target="_blank" rel="noopener noreferrer">
          <img src="/partners/khipux-logo.webp" alt="KHIPUx" />
        </a>
      </div>
    </section>
  );
}
