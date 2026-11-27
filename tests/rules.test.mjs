import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { compileRulesDocument } from "../scripts/rules-document.ts";
import { pages, pagePath, pageFromPathname } from "../src/routes.ts";
import { languageFromPathname } from "../src/language.ts";

const source = await readFile("public/bases-y-reglas.md", "utf8");
const document = compileRulesDocument(source);

test("public rules match the updated document without internal version status", () => {
  assert.equal(createHash("sha256").update(source).digest("hex"),
    "1998040d321b22098804bb18ed0b7d743646bb2682c35ca1ca57e57e18e17be7");
  assert.doesNotMatch(source, /\| Versión \||Bases aprobadas/);
  assert.doesNotMatch(document.html, /borrador|draft|Bases aprobadas/i);
  assert.equal(document.eventName, "Hackatón Global del Quipu 2026");
  assert.equal(document.tagline, "Descifrando el Quipu");
});

test("all twenty rules sections have unique, sequential anchor targets", () => {
  assert.equal(document.sections.length, 20);
  assert.deepEqual(document.sections.map(section => section.number), Array.from({ length: 20 }, (_, i) => i + 1));
  assert.equal(new Set(document.sections.map(section => section.id)).size, 20);
  for (const section of document.sections) {
    assert.ok(document.html.includes(`<h2 id="${section.id}" tabindex="-1">`));
  }
});

test("the full approved document retains all tables, schedules and contact links", () => {
  assert.equal((document.html.match(/<table>/g) ?? []).length, 12);
  assert.equal((document.html.match(/<h3>/g) ?? []).length, 3);
  assert.match(document.html, /<th scope="col">/);
  assert.match(document.html, /15 equipos\)<br>80 personas/);
  assert.match(document.html, /5 minutos de exposición \+ 3 minutos de preguntas/);
  assert.match(document.html, /Slot: 3 min exposición \+ 2 min preguntas/);
  assert.match(document.html, /derechos de explotación comercial/);
  assert.match(document.html, /licencia no exclusiva, perpetua y gratuita/);
  assert.match(document.html, /25 Noviembre/);
  assert.match(document.html, /Por definir/);
  for (const address of ["alejo.rojas@pucp.pe", "shiara.arauzo@gmail.com", "hi@cueva.io"]) {
    assert.ok(document.html.includes(`href="mailto:${address}"`), address);
  }
});

test("updated Friday schedule starts in the afternoon and talks match the supplied agenda", () => {
  const friday = source.split("**Viernes 27 de noviembre de 2026**")[1].split("**Sábado")[0];
  const rows = friday.trim().split("\n").filter(line => line.startsWith("| ")).slice(2);
  assert.equal(rows.length, 9);
  assert.match(rows[0], /^\| 17:30-18:30 \| Acreditación presencial y check-in remoto/);
  assert.match(rows[1], /^\| 18:30-19:00 \| Inauguración y kickoff/);
  assert.match(rows[2], /Charla del corpus y modelo etnohistórico\. Alejo Rojas/);
  assert.doesNotMatch(friday, /\| (?:0?9:00|0?9:45|10:15|11:30|13:30)|Ponencia magistral/);
  const saturday = source.split("**Sábado 28 de noviembre de 2026**")[1].split("**Domingo")[0];
  assert.match(saturday, /\| 10:30-11:00 \| Charla: Etnohistoria del Quipu\. Martti Pärssinen \|/);
  assert.match(saturday, /\| 12:30-13:00 \| Charla: Computación Inka\. Dhavit Prem \|/);
  assert.match(source, /jueces no pueden competir ni integrar equipos participantes/);
  assert.doesNotMatch(source, /equipos premiables|publicación impresa de lujo/i);
});

test("source HTML and unsafe link schemes cannot become executable page markup", () => {
  const header = "**Title**\n\n**Event**\n\n*Subtitle*\n\n";
  const result = compileRulesDocument(`${header}**1\\. Rules**\n\n<script>alert(1)</script>\n\n[Unsafe](javascript:alert%281%29) [Safe](https://example.com) ![Image](https://example.com/image.png)`);
  assert.doesNotMatch(result.html, /<script|href="javascript:|<img/);
  assert.match(result.html, /&lt;script&gt;/);
  assert.match(result.html, /href="https:\/\/example.com"/);
  assert.throws(() => compileRulesDocument("Missing document header"));
});

test("all locale/page routes round trip, including trailing slashes and rules pages", () => {
  for (const language of ["es", "en"]) for (const page of pages) {
    const path = pagePath(language, page);
    assert.equal(pageFromPathname(path), page);
    assert.equal(languageFromPathname(path), language);
    if (path !== "/") assert.equal(pageFromPathname(`${path}/`), page);
  }
  assert.equal(pagePath("es", "rules"), "/bases");
  assert.equal(pagePath("en", "rules"), "/en/rules");
});

test("the landing links to local rules rather than the former external Google Doc", async () => {
  const app = await readFile("src/App.tsx", "utf8");
  assert.match(app, /const rulesUrl = pagePath\(language, "rules"\)/);
  assert.equal((app.match(/href=\{rulesUrl\}/g) ?? []).length, 1);
  assert.doesNotMatch(app, /docs\.google\.com/);
  assert.doesNotMatch(app, /href=\{rulesUrl\} target=/);
});
