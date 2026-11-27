import type { Language } from "./content";

export function languageFromPathname(pathname: string): Language {
  return /^\/en(?:\/|$)/.test(pathname) ? "en" : "es";
}
