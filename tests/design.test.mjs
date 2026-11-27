import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const app = await readFile("src/App.tsx", "utf8");
const chrome = await readFile("src/SiteChrome.tsx", "utf8");
const rules = await readFile("src/RulesPage.tsx", "utf8");
const css = await readFile("src/styles.css", "utf8");

test("the chronicle frame and typography carry across the landing, brand, and rules", async () => {
  assert.equal((app.match(/className="frame inner-page-frame"><InkFrame/g) ?? []).length, 2);
  assert.match(css, /:root\s*\{\s*font-family: var\(--display\)/);
  assert.doesNotMatch(css, /Manrope|brand-artwork-palette/);
});

test("research questions are informational articles, without selection state or decoration", () => {
  assert.match(app, /className="question-item"/);
  assert.doesNotMatch(app, /selectedTrack|fieldset|type="radio"|track-index|track-choice|track-note/);
});

test("headings have no eyebrows and call-to-action buttons contain no arrow components", async () => {
  for (const source of [app, chrome, rules, await readFile("src/BrandPage.tsx", "utf8"), await readFile("src/EventSections.tsx", "utf8")]) {
    assert.doesNotMatch(source, /hero-kicker|section-label/);
    for (const button of source.matchAll(/<a className="button[^"]*"[^>]*>([\s\S]*?)<\/a>/g)) {
      assert.doesNotMatch(button[1], /<Arrow|<svg|[↗→←↑↓]/);
    }
    for (const button of source.matchAll(/<Button\b[^>]*>([\s\S]*?)<\/Button>/g)) assert.doesNotMatch(button[1], /<Arrow|[↗→←↑↓]/);
  }
  assert.match(css, /\.text-link svg, \.arrow-link svg \{ opacity: 0;/);
  assert.match(css, /:is\(:focus-visible, :active\) svg \{ opacity: 1;/);
  assert.match(css, /:hover svg \{ opacity: 1;/);
});

test("all pages share navigation and language switching", () => {
  assert.match(app, /<SiteHeader language=\{language\} page=\{page\}/);
  assert.doesNotMatch(app, /SiteFooter|site-footer/);
  for (const target of ["#tracks", "#faq", 'pagePath(language, "rules")', 'pagePath(language, "brand")']) {
    assert.ok(chrome.includes(target), target);
  }
  assert.match(chrome, /pagePath\(locale, page\)/);
  assert.match(chrome, /t\.brand, current: page === "brand"/);
  assert.doesNotMatch(chrome, /<Brand |quipu-logo|<DropdownMenu /);
  assert.doesNotMatch(chrome, /<Button |mobile-navigation|es \? "Menú"/);
  assert.doesNotMatch(chrome, /Unirse|Join|header-register|<details|mailto:|Contacto|Contact|<footer/);
});

test("the examples appear next to the model on the rules page, not the landing", () => {
  assert.doesNotMatch(app, /<ModelSection |<ProjectExamples |<ResourcesSection /);
  assert.match(rules, /<ModelSection language=\{language\} full \/>/);
  assert.match(rules, /<ProjectExamples language=\{language\} onRulesPage \/>/);
  assert.match(rules, /<ResourcesSection language=\{language\} onRulesPage \/>/);
});
test("FAQ uses shadcn accordion and full prize details remain visible", () => {
  assert.match(app, /id="faq"/);
  assert.match(app, /t.faq.map/);
  assert.match(app, /<Accordion type="single" collapsible/);
  assert.match(app, /<AccordionTrigger>/);
  assert.match(app, /\{prize.place\}/);
  assert.match(app, /\{prize.extra\}/);
  assert.match(rules, /dangerouslySetInnerHTML=\{\{ __html: document.html \}\}/);
});

test("the countdown sits in the scroll story and the cronograma precedes the FAQ", async () => {
  assert.ok(app.indexOf("<Countdown ") > app.indexOf("team-screen"));
  assert.ok(app.indexOf("<DatesSection") > app.indexOf("<Countdown "));
  assert.ok(app.indexOf("<DatesSection") < app.indexOf('id="faq"'), "cronograma precedes FAQ");
  assert.ok(app.indexOf('id="faq"') < app.indexOf("<Partners "), "FAQ precedes partners");
  assert.ok(app.includes('id="tracks"'));
  assert.ok(app.indexOf("<Countdown ") > app.indexOf('id="tracks"'));
  assert.doesNotMatch(app, /RulesSection|#bases/);
  assert.match(app, /<DatesSection language=\{language\} \/>/);
  const sections = await readFile("src/EventSections.tsx", "utf8");
  assert.doesNotMatch(sections, /id="bases"|RulesSection/);
  assert.match(sections, /id="agenda"/);
  assert.match(sections, /role="timer" aria-live="off"/);
  assert.match(sections, /useState<number \| null>\(null\)/);
});

test("shared UI components use the shadcn Radix structure rather than handwritten interaction handlers", async () => {
  for (const name of ["button", "accordion", "dropdown-menu"]) {
    const component = await readFile(`src/components/ui/${name}.tsx`, "utf8");
    assert.match(component, /from "radix-ui"/);
    assert.match(component, /data-slot=/);
  }
});

test("visitor-facing rules copy does not mention internal approval or version status", async () => {
  for (const source of [rules, await readFile("src/EventSections.tsx", "utf8")]) {
    assert.doesNotMatch(source, /aprobad|approved|rules-status|document\.status/i);
  }
  assert.match(rules, /Descargar las bases/);
});
