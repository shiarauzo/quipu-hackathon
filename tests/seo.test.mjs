import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { readFile, stat } from "node:fs/promises";
import { buildSeo, renderSeoHead, renderSitemap, pageUrl, siteUrl } from "../src/seo.ts";
import { pages } from "../src/routes.ts";
import { brandAssets } from "../src/brand-assets.ts";

test("the production domain is used throughout metadata, structured data, sitemap and robots", async () => {
  assert.equal(siteUrl, "https://hackatonquipu.com");
  for (const language of ["es", "en"]) for (const page of pages) {
    const seo = buildSeo(language, page);
    assert.equal(new URL(seo.url).origin, siteUrl);
    assert.equal(new URL(seo.image).origin, siteUrl);
    for (const alternate of seo.alternates) assert.equal(new URL(alternate.url).origin, siteUrl);
    assert.doesNotMatch(renderSeoHead(seo), /quipu\.cueva\.io/);
  }
  assert.doesNotMatch(renderSitemap(), /quipu\.cueva\.io/);
  const robots = await readFile("public/robots.txt", "utf8");
  assert.ok(robots.includes(`Sitemap: ${siteUrl}/sitemap.xml`));
  assert.doesNotMatch(robots, /quipu\.cueva\.io/);
});

test("every locale and page has distinct, complete, indexable metadata", () => {
  const titles = new Set();
  for (const language of ["es", "en"]) for (const page of pages) {
    const seo = buildSeo(language, page);
    const head = renderSeoHead(seo);
    titles.add(seo.title);
    assert.ok(seo.title.length <= 65);
    assert.ok(seo.description.length >= 100 && seo.description.length <= 165);
    assert.equal(seo.url, pageUrl(language, page));
    for (const property of ["og:title", "og:description", "og:url", "og:locale", "og:locale:alternate", "og:image", "og:image:width", "og:image:height", "og:image:type", "og:image:alt"]) {
      assert.ok(head.includes(`property="${property}"`), property);
    }
    for (const name of ["description", "robots", "twitter:card", "twitter:title", "twitter:description", "twitter:image", "twitter:image:alt"]) {
      assert.ok(head.includes(`name="${name}"`), name);
    }
    assert.match(head, /max-image-preview:large/);
    assert.doesNotMatch(head, /noindex/);
    assert.equal((head.match(/<title>/g) ?? []).length, 1);
  }
  assert.equal(titles.size, 8);
});

test("Spanish and English canonicals have reciprocal, page-specific alternates", () => {
  for (const page of pages) {
    for (const language of ["es", "en"]) {
      assert.deepEqual(buildSeo(language, page).alternates, [
        { language: "es", url: pageUrl("es", page) },
        { language: "en", url: pageUrl("en", page) },
        { language: "x-default", url: pageUrl("es", page) },
      ]);
    }
  }
});

test("event data uses verified dates, hybrid mode and location without invented prices or times", () => {
  const event = buildSeo("es", "home").structuredData["@graph"].find(item => item["@type"] === "Event");
  assert.equal(event.startDate, "2026-11-27");
  assert.equal(event.endDate, "2026-11-29");
  assert.equal(event.eventAttendanceMode, "https://schema.org/MixedEventAttendanceMode");
  assert.equal(event.location.address.addressCountry, "PE");
  assert.equal(event.organizer.length, 4);
  assert.equal(event.sponsor.name, "KHIPUx");
  assert.equal(event.offers, undefined);
  assert.ok(!buildSeo("en", "brand").structuredData["@graph"].some(item => item["@type"] === "Event"));
  assert.ok(!buildSeo("es", "rules").structuredData["@graph"].some(item => item["@type"] === "Event"));
  assert.equal(buildSeo("es", "rules").url, "https://hackatonquipu.com/bases");
  assert.equal(buildSeo("en", "rules").url, "https://hackatonquipu.com/en/rules");
});

test("head serialization escapes HTML and cannot close the JSON-LD script", () => {
  const seo = buildSeo("es", "home");
  const head = renderSeoHead({ ...seo, title: 'Quipu "<test>"', structuredData: { value: "</script><script>alert(1)</script>" } });
  assert.match(head, /&quot;&lt;test&gt;&quot;/);
  assert.doesNotMatch(head, /<script>alert/);
  assert.match(head, /\\u003c\/script>/);
});

test("sitemap lists all canonical pages with language alternates", () => {
  const xml = renderSitemap();
  assert.equal((xml.match(/<url>/g) ?? []).length, 8);
  assert.equal((xml.match(/<xhtml:link /g) ?? []).length, 24);
  for (const language of ["es", "en"]) for (const page of pages) {
    assert.ok(xml.includes(`<loc>${pageUrl(language, page)}</loc>`));
  }
  assert.doesNotMatch(xml, /localhost|vercel\.app|https?:\/\/[^"<\s]*\?/);
});

test("OG artwork is 1200 × 630, JPEG/PNG, and separate from square Luma artwork", async () => {
  for (const language of ["es", "en"]) {
    for (const extension of ["jpg", "png"]) {
      const file = `public${brandAssets[language].og}.${extension}`;
      const image = await sharp(file).metadata();
      assert.equal(image.width, 1200);
      assert.equal(image.height, 630);
      assert.equal(image.hasAlpha, false);
      if (extension === "jpg") assert.ok((await stat(file)).size < 300_000);
    }
  }
  const luma = await sharp(`public${brandAssets.es.luma}.png`).metadata();
  assert.equal(luma.width, 1600);
  assert.equal(luma.height, 1600);
  assert.notEqual(buildSeo("es", "home").image, buildSeo("en", "home").image);
});
