import { renderToString } from "react-dom/server";
import { App } from "./App";
import type { Language } from "./content";
import type { Page } from "./routes";

export function render(language: Language, page: Page = "home") {
  return renderToString(<App initialLocale={language} initialPage={page} />);
}
