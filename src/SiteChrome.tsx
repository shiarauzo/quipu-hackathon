import { content } from "./content";
import type { Language } from "./content";
import { pagePath } from "./routes";
import type { Page } from "./routes";

export function SiteHeader({ language, page }: { language: Language; page: Page }) {
  const t = content[language];
  const es = language === "es";
  const home = pagePath(language, "home");
  const links = [
    { href: `${home}#tracks`, label: t.nav[0] },
    { href: `${pagePath(language, "rules")}#modelo`, label: es ? "Modelo" : "Model" },
    { href: `${pagePath(language, "rules")}#recursos`, label: es ? "Recursos" : "Resources" },
    { href: `${home}#faq`, label: t.nav[2] },
    { href: pagePath(language, "brand"), label: t.brand, current: page === "brand" },
  ];
  return (
    <header className="site-header">
      <nav className="desktop-navigation" aria-label={es ? "Navegación principal" : "Main navigation"}>
        {links.map(link => (
          <a key={link.href} href={link.href} aria-current={link.current ? "page" : undefined}>{link.label}</a>
        ))}
      </nav>
      <div className="header-actions">
        <div className="language-control" role="group" aria-label={t.languageLabel}>
          {(["es", "en"] as const).map(locale => (
            <a key={locale} href={pagePath(locale, page)} hrefLang={locale} lang={locale} aria-current={locale === language ? "page" : undefined}>{locale.toUpperCase()}</a>
          ))}
        </div>
      </div>
    </header>
  );
}
