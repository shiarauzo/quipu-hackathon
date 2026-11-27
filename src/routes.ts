import type { Language } from "./content.ts";

export const pages = ["home", "brand", "rules", "deck"] as const;
export type Page = typeof pages[number];

const paths = {
  es: { home: "/", brand: "/brand", rules: "/bases", deck: "/deck" },
  en: { home: "/en", brand: "/en/brand", rules: "/en/rules", deck: "/en/deck" },
} as const;

export function pagePath(language: Language, page: Page) {
  return paths[language][page];
}

export function pageFromPathname(pathname: string): Page {
  const path = pathname.replace(/\/$/, "") || "/";
  return pages.find(page => paths.es[page] === path || paths.en[page] === path) ?? "home";
}
