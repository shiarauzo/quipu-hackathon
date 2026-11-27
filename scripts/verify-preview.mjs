import assert from "node:assert/strict";
import { buildSeo } from "../src/seo.ts";
import sharp from "sharp";
import { pageFromPathname, pagePath } from "../src/routes.ts";
import { readFile } from "node:fs/promises";
import { brandAssets, quipuArtworkUrl, quipuLogoUrl } from "../src/brand-assets.ts";
import { eventCheckIn } from "../src/event.ts";

const paper = /--paper:\s*#([a-f\d]{6})/i.exec(await readFile("src/styles.css", "utf8"))[1];
const paperRgb = [0, 2, 4].map(start => Number.parseInt(paper.slice(start, start + 2), 16));

const origin = process.argv[2] ?? "http://127.0.0.1:4319";
const resourceFiles = ["quipus_hackathon_csv.zip", "quipus_hackathon_sqlite.zip", "LEEME.txt", "LICENSE-OKR.txt"];
for (const [path, language, heading] of [
  ["/", "es", "Hackathon del quipu"],
  ["/en", "en", "Quipu hackathon"],
  ["/brand", "es", "Marca"],
  ["/en/brand", "en", "Brand"],
  ["/bases", "es", "Bases y reglas"],
  ["/en/rules", "en", "Hackathon rules"],
]) {
  const response = await fetch(new URL(path, origin));
  const html = await response.text();
  assert.equal(response.status, 200, path);
  assert.doesNotMatch(html, /bootcamp/i, `${path}: no private material references`);
  assert.ok(html.includes(`<html lang="${language}"`), `${path}: document language`);
  const h1 = html.match(/<h1([^>]*)>([\s\S]*?)<\/h1>/);
  const renderedHeading = h1?.[1].match(/aria-label="([^"]+)"/)?.[1] ?? h1?.[2]
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  assert.equal(renderedHeading, heading, `${path}: prerendered page, not SPA fallback`);
  const page = pageFromPathname(path);
  if (page !== "brand") {
    assert.ok(html.includes(`href="${pagePath(language, "rules")}#modelo"`), `${path}: model in site navigation`);
    assert.doesNotMatch(html, /notes\.granola\.ai/, `${path}: no internal meeting link`);
  }
  if (page === "rules") {
    const model = html.match(/<section id="modelo"[\s\S]*?<\/section>/)?.[0];
    assert.ok(model, `${path}: prerendered model`);
    assert.match(model, /<h2[^>]*>[^<]*Huánuco[^<]*<\/h2>/, `${path}: reference case`);
    assert.match(model, /1549/, `${path}: date of the historical document`);
    assert.doesNotMatch(model, /Alejo Rojas/, `${path}: guide focuses on the model`);
    assert.match(model, /\(800 \+ 700\) \+ 500<\/span> <strong>= 2[.,]000/, `${path}: state subtotal matches the CSV`);
    assert.match(model, /\(800 \+ 580\) \+ 500<\/span> <strong>= 1[.,]880/, `${path}: local subtotal matches the CSV`);
    assert.match(model, /<dl>[\s\S]*?<dt>[^<]+<\/dt>[\s\S]*?<\/dl>/, `${path}: data variables`);
    assert.ok(model.includes('href="#seccion-3"') && model.includes('href="#recursos"'), `${path}: links to the questions and dataset`);
    assert.match(model, /id="ficha-huanuco"[\s\S]*?href="\/recursos\/huanuco-QU10001\.csv"[\s\S]*?<tbody>/, `${path}: model reference table and download`);
    assert.match(html, /id="empezar"[\s\S]*?KH0304[\s\S]*?khipufieldguide\.com/, `${path}: data quickstart and external references`);
    const resources = html.match(/<section id="recursos"[\s\S]*?<\/section>/)?.[0];
    assert.ok(resources, `${path}: prerendered resources section`);
    assert.match(resources, new RegExp(`<h2[^>]*>${language === "es" ? "Recursos" : "Resources"}</h2>`));
    for (const file of resourceFiles) assert.ok(resources.includes(`href="/recursos/${file}"`), `${path}: ${file}`);
    assert.equal((resources.match(/\sdownload=""/g) ?? []).length, resourceFiles.length, `${path}: downloadable resources`);
    assert.ok(resources.includes("https://doi.org/10.5281/zenodo.18025748"), `${path}: source attribution`);
    assert.ok(resources.includes('href="#seccion-8"'), `${path}: usage terms`);
  }
  assert.ok(!html.includes('class="brand"'), `${path}: no Quipu logo in site header`);
  assert.ok(!/bases aprobadas|approved (?:Spanish )?rules|rules-status/i.test(html), `${path}: no internal rules approval copy`);
  assert.ok(html.includes('class="site-header"'), `${path}: shared header`);
  assert.ok(!html.includes('class="site-footer"'), `${path}: no site footer`);
  if (page === "rules") {
    const examples = html.match(/<section id="ejemplos"[\s\S]*?<\/section>/)?.[0];
    assert.ok(examples, `${path}: participant examples`);
    assert.equal((examples.match(/class="project-entry"/g) ?? []).length, 3, `${path}: three project examples`);
    assert.ok(examples.includes('href="#empezar"'), `${path}: project quickstart`);
  }
  if (page === "home") {
    assert.ok(!html.includes('id="modelo"'), `${path}: model stays on the rules page`);
    assert.ok(!html.includes('id="ejemplos"'), `${path}: examples stay on the rules page`);
    assert.ok(!html.includes('id="recursos"'), `${path}: resources stay on the rules page`);
  }
  for (const target of ["#tracks", "#faq"]) assert.ok(html.includes(`href="${pagePath(language, "home")}${target}"`));
  assert.ok(!html.includes(`href="${pagePath(language, "home")}#premios"`), `${path}: prizes stay out of the header`);
  assert.ok(!new RegExp(`<nav[\\s\\S]*?>[\\s\\S]*href="${pagePath(language, "rules")}"[\\s\\S]*</nav>`).test(html), `${path}: rules stay out of the header`);
  assert.ok(html.includes(`href="${pagePath(language, "brand")}"`), `${path}: brand navigation`);
  const buttons = [...html.matchAll(/<(a|button)\b(?=[^>]*(?:data-slot="button"|class="button ))[^>]*>([\s\S]*?)<\/\1>/g)];
  assert.ok(html.includes('data-slot="dropdown-menu-trigger"'), `${path}: logo opens navigation`);
  assert.doesNotMatch(html, />(Menú|Menu)</, `${path}: no boxed menu button`);
  if (page === "home") {
    assert.ok(buttons.length >= 1, `${path}: shadcn buttons`);
    for (const button of buttons) assert.ok(!/<svg|[↗→←↑↓]/.test(button[2]), `${path}: text-only buttons`);
  } else {
    assert.equal(buttons.length, 0, `${path}: no boxed header menu button`);
  }
  const seo = buildSeo(language, page);
  for (const expected of [
    `<link rel="canonical" href="${seo.url}"`,
    `<meta property="og:image" content="${seo.image}"`,
    '<meta property="og:image:width" content="1200"',
    '<meta property="og:image:height" content="630"',
    '<meta name="twitter:card" content="summary_large_image"',
  ]) assert.ok(html.includes(expected), `${path}: ${expected}`);
  for (const alternate of seo.alternates) assert.ok(html.includes(`hreflang="${alternate.language}" href="${alternate.url}"`));
  assert.ok(JSON.parse(html.match(/<script type="application\/ld\+json" id="structured-data">([\s\S]*?)<\/script>/)[1])["@graph"].length > 0);
  const image = await fetch(new URL(new URL(seo.image).pathname, origin));
  assert.equal(image.status, 200, seo.image);
  assert.match(image.headers.get("content-type"), /image\/jpeg/);
  const imageBytes = Buffer.from(await image.arrayBuffer());
  const dimensions = await sharp(imageBytes).metadata();
  assert.equal(dimensions.width, 1200);
  assert.equal(dimensions.height, 630);
  assert.ok(imageBytes.length < 300_000);
  const corner = await sharp(imageBytes).extract({ left: 0, top: 0, width: 1, height: 1 }).raw().toBuffer();
  assert.ok(paperRgb.every((value, channel) => Math.abs(value - corner[channel]) <= 2), `${path}: social image uses the paper theme`);
  if (page === "home") {
    assert.ok(!html.includes('class="quipu-fallback"'), `${path}: side quipu stays off the landing`);
    assert.doesNotMatch(html, /Switched to client rendering/, `${path}: suspense does not fall back to client rendering`);
    assert.ok((html.match(new RegExp(`href="${pagePath(language, "rules")}"`, "g")) ?? []).length >= 2, `${path}: local rules links in intro and navigation`);
    assert.equal((html.match(/class="question-item"/g) ?? []).length, 3);
    assert.ok(!/type="radio"|track-choice|track-index|section-label|hero-kicker/.test(html), `${path}: informational tracks and no eyebrows`);
    assert.ok(html.includes('id="faq"'), `${path}: restored FAQ`);
    const main = html.match(/<main[\s\S]*?<\/main>/)?.[0];
    const orderedSections = [...main.matchAll(/<section id="([^"]+)"/g)].map(match => match[1]);
    assert.equal(orderedSections[0], "tracks", `${path}: challenge questions follow the title`);
    assert.ok(orderedSections.indexOf("cuenta-regresiva") < orderedSections.indexOf("premios"), `${path}: countdown precedes prizes`);
    assert.ok(!orderedSections.includes("modelo") && !orderedSections.includes("recursos") && !orderedSections.includes("ejemplos"), `${path}: model, examples and resources stay off the landing`);
    const agendaIndex = orderedSections.indexOf("agenda");
    const faqIndex = orderedSections.indexOf("faq");
    assert.ok(agendaIndex >= 0 && faqIndex > agendaIndex, `${path}: cronograma precedes FAQ`);
    assert.match(html, /class="intro-date"[^>]*>[^<]+<\/p><h1 id="intro-title"/, `${path}: date above the hero title`);
    assert.doesNotMatch(html.match(/<header class="intro"[\s\S]*?<\/header>/)?.[0] ?? "", /intro-timer|timer-unit/, `${path}: hero has no countdown`);
    assert.match(html, /class="intro-credit-line"[\s\S]*?\/partners\/khipu-logo\.webp/, `${path}: KHIPU organizer credit`);
    const agenda = main.match(/<section id="agenda"[\s\S]*?<\/section>/)?.[0];
    assert.equal((agenda.match(/<article>/g) ?? []).length, 3, `${path}: three agenda days`);
    for (const [date, slots] of [
      ["27", [["17:30", "17:30-18:30"], ["18:30", "18:30-19:00"], ["19:00", "19:00-19:30"], ["19:30", "19:30-20:00"], ["20:00", "20:00-20:20"], ["20:20", "20:20-21:00"], ["21:00", "21:00-21:30"]]],
      ["28", [["09:00", "09:00-09:20"], ["09:20", "09:20-10:30"], ["10:30", "10:30-11:00"], ["11:00", "11:00-12:30"], ["12:30", "12:30-13:00"], ["13:00", "13:00-14:00"], ["14:00", "14:00-18:00"], ["18:00", "18:00-20:00"], ["20:00", "20:00"]]],
      ["29", [["08:00", "08:00-09:15"], ["09:15", "09:15"], ["09:15", "09:15-09:55"], ["10:00", "10:00"], ["10:00", "10:00-11:00"], ["11:00", "11:00-11:30"], ["11:30", "11:30-12:00"]]],
    ]) {
      for (const [start, label] of slots) {
        assert.match(agenda, new RegExp(`datetime="2026-11-${date}T${start}:00-05:00">${label}</time>`, "i"), `${path}: Nov ${date}, ${label} in Lima`);
      }
    }
    assert.doesNotMatch(agenda, /cronograma completo|full schedule/i, `${path}: no extra schedule link`);
    assert.ok(html.includes('data-slot="accordion-trigger"'), `${path}: shadcn FAQ`);
    assert.ok(html.includes('role="timer"'), `${path}: countdown clock`);
    assert.ok(html.includes(`data-check-in="${eventCheckIn}"`), `${path}: countdown targets afternoon check-in`);
    assert.match(html, /25 de noviembre|November 25/, `${path}: registration closes November 25`);
    assert.ok(!/2026-11-22|2026-11-27T09:00:00-05:00|22 de noviembre|November 22/.test(html), `${path}: no stale registration or check-in dates`);
    assert.ok(!html.includes("docs.google.com"), `${path}: no stale external rules link`);
  }
  if (page === "rules") {
    assert.equal((html.match(/<h2 id="seccion-/g) ?? []).length, 20, `${path}: full rules document`);
    assert.ok(html.includes('class="rules-document" lang="es"'), `${path}: source language`);
    assert.doesNotMatch(html, /<td\b[^>]*>Versión<\/td>/, `${path}: no internal version row`);
    assert.ok(!/Borrador|Draft document|Documento en borrador/i.test(html), `${path}: no stale draft claims`);
    assert.ok(html.includes('href="/bases-y-reglas.md" download'), `${path}: downloadable original`);
    assert.ok(html.includes("25 Noviembre"), `${path}: updated registration deadline in document`);
    assert.match(html, /<td\b[^>]*>17:30-18:30<\/td>/, `${path}: afternoon check-in in document`);
    assert.ok(html.includes("Charla: Etnohistoria del Quipu. Martti Pärssinen"), `${path}: updated Saturday talk`);
  }
  if (path.includes("brand")) {
    const images = brandAssets[language];
    assert.ok(html.includes(`src="${images.og}.jpg"`), `${path}: OG preview matches metadata`);
    assert.ok(html.includes(`src="${images.luma}.png"`), `${path}: Luma preview matches locale`);
    assert.ok(html.includes(`href="${quipuLogoUrl}" download`), `${path}: canonical logo download`);
    assert.ok(html.includes(`href="${quipuArtworkUrl}" download`), `${path}: shared illustration download`);
    const downloads = [...html.matchAll(/href="([^"]+\.(?:svg|png|jpg|avif|webp|zip))" download/g)].map(m => m[1]);
    assert.equal(downloads.length, 38, `${path}: complete set of download links`);
    for (const href of downloads) {
      const asset = await fetch(new URL(href, origin));
      assert.equal(asset.status, 200, href);
      const bytes = Buffer.from(await asset.arrayBuffer());
      assert.deepEqual(bytes, await readFile(`public${href}`), `${href}: hosted download matches verified export`);
    }
  }
  console.log(`Verified ${path}`);
}
const sitemap = await (await fetch(new URL("/sitemap.xml", origin))).text();
assert.equal((sitemap.match(/<loc>/g) ?? []).length, 8);
assert.equal((sitemap.match(/<xhtml:link /g) ?? []).length, 24);
const source = await fetch(new URL("/bases-y-reglas.md", origin));
assert.equal(source.status, 200);
assert.equal(await source.text(), await readFile("public/bases-y-reglas.md", "utf8"), "downloaded source matches the published document exactly");
console.log("Verified sitemap, language alternates, structured data, and OG images.");
for (const file of [...resourceFiles, "huanuco-QU10001.csv"]) {
  const href = `/recursos/${file}`;
  const asset = await fetch(new URL(href, origin));
  assert.equal(asset.status, 200, href);
  assert.deepEqual(Buffer.from(await asset.arrayBuffer()), await readFile(`public${href}`), `${href}: download matches the packaged asset`);
}
console.log("Verified all four dataset resource downloads.");
for (const userAgent of ["facebookexternalhit/1.1", "Twitterbot/1.0", "LinkedInBot/1.0", "WhatsApp/2.0"]) {
  const response = await fetch(new URL("/", origin), { headers: { "user-agent": userAgent } });
  const html = await response.text();
  assert.equal(response.status, 200, userAgent);
  assert.ok(html.includes(`<meta property="og:image" content="${buildSeo("es", "home").image}"`), userAgent);
}
console.log("Verified OG metadata responses for Facebook, X, LinkedIn, and WhatsApp crawler user agents.");
