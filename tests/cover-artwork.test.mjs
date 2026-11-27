import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import sharp from "sharp";
import { artworkPalette } from "../scripts/artwork.mjs";
import { brandAssets, cuscoDrawingUrl, quipuArtworkUrl, quipuDrawingUrl, quipuLogoUrl } from "../src/brand-assets.ts";
import { buildSeo } from "../src/seo.ts";
import { renderChronicleDrawing, renderCover } from "../scripts/cover-artwork.mjs";

const palette = await artworkPalette();
const paper = [1, 3, 5].map(start => Number.parseInt(palette.paper.slice(start, start + 2), 16));

test("fresh generator output also uses the light theme, not just checked-in image fixtures", async () => {
  for (const [kind, language] of [["og", "es"], ["luma", "en"]]) {
    const cover = await renderCover(kind, language);
    for (const format of ["png", "jpg"]) {
      const image = sharp(cover[format]);
      assert.equal((await image.metadata()).hasAlpha, false);
      const corner = await image.clone().extract({ left: 0, top: 0, width: 1, height: 1 }).raw().toBuffer();
      assert.ok(paper.every((value, channel) => Math.abs(value - corner[channel]) <= 2));
      const stats = await image.clone().stats();
      assert.ok(stats.channels.every(channel => channel.mean > 175), `${kind}/${language}/${format}: reject dark or blank-black renders`);
    }
  }
});

test("every ES/EN social cover is opaque, nonblank and uses the site's paper/terracotta palette", async () => {
  for (const language of ["es", "en"]) for (const kind of ["og", "luma"]) for (const format of ["png", "jpg"]) {
    const file = `public${brandAssets[language][kind]}.${format}`;
    const image = sharp(file);
    const metadata = await image.metadata();
    assert.equal(metadata.width, kind === "og" ? 1200 : 1600, file);
    assert.equal(metadata.height, kind === "og" ? 630 : 1600, file);
    assert.equal(metadata.hasAlpha, false, `${file}: no accidental transparent/black background`);
    const corner = await image.clone().extract({ left: 0, top: 0, width: 1, height: 1 }).raw().toBuffer();
    for (let channel = 0; channel < 3; channel++) assert.ok(Math.abs(corner[channel] - paper[channel]) <= 2, `${file}: paper background`);
    const pixels = await image.clone().resize(320, 168, { fit: "fill" }).removeAlpha().raw().toBuffer();
    let background = 0, clay = 0, dark = 0;
    for (let i = 0; i < pixels.length; i += 3) {
      if (paper.every((value, channel) => Math.abs(pixels[i + channel] - value) < 16)) background++;
      if (pixels[i] > pixels[i + 1] + 25 && pixels[i] > pixels[i + 2] + 28) clay++;
      if (pixels[i] < 100 && pixels[i + 1] < 100 && pixels[i + 2] < 100) dark++;
    }
    const count = pixels.length / 3;
    assert.ok(background / count > .65, `${file}: cover must not regress to dark theme`);
    assert.ok(clay > 10 && clay < 700, `${file}: terracotta is reserved for the mark`);
    assert.ok(dark > 200, `${file}: readable wordmark/partner artwork, not a blank export`);
  }
});

test("PNG and JPEG cover downloads have matching artwork and separate localized versions", async () => {
  for (const language of ["es", "en"]) for (const kind of ["og", "luma"]) {
    const base = `public${brandAssets[language][kind]}`;
    const png = await sharp(`${base}.png`).resize(160, 84, { fit: "fill" }).raw().toBuffer();
    const jpg = await sharp(`${base}.jpg`).resize(160, 84, { fit: "fill" }).raw().toBuffer();
    const difference = png.reduce((sum, value, index) => sum + Math.abs(value - jpg[index]), 0) / png.length;
    assert.ok(difference < 3, `${base}: PNG/JPG content parity`);
  }
  for (const kind of ["og", "luma"]) {
    assert.notDeepEqual(await readFile(`public${brandAssets.es[kind]}.png`), await readFile(`public${brandAssets.en[kind]}.png`), `${kind}: English is not a copy of Spanish`);
  }
});

test("legacy image links serve the same corrected artwork as the cache-fresh URLs", async () => {
  for (const [legacy, current] of [
    ["/brand/quipu-og", brandAssets.es.og],
    ["/brand/quipu-og-en", brandAssets.en.og],
    ["/brand/quipu-luma", brandAssets.es.luma],
    ["/brand/quipu-og-paper", brandAssets.es.og],
    ["/brand/quipu-og-paper-en", brandAssets.en.og],
    ["/brand/quipu-luma-paper", brandAssets.es.luma],
    ["/brand/quipu-luma-paper-en", brandAssets.en.luma],
  ]) for (const format of ["png", "jpg"]) {
    assert.deepEqual(await readFile(`public${legacy}.${format}`), await readFile(`public${current}.${format}`));
  }
});

test("the transparent download uses the same ink drawing as the interactive hero", async () => {
  const file = `public${quipuArtworkUrl}`;
  assert.deepEqual(await readFile(file), await renderChronicleDrawing());
  assert.equal((await sharp(file).metadata()).hasAlpha, true);
  const page = await readFile("src/BrandPage.tsx", "utf8");
  for (const [url, name] of [[quipuDrawingUrl, "quipuDrawingUrl"], [cuscoDrawingUrl, "cuscoDrawingUrl"]]) {
    assert.ok((await sharp(`public${url}`).metadata()).width > 0);
    assert.ok(page.includes(`src={${name}}`));
  }
  assert.match(await readFile("src/components/InteractiveQuipu.tsx", "utf8"), /const SVG_URL = quipuDrawingUrl/);
  assert.match(await readFile("src/CuscoMap.tsx", "utf8"), /src=\{cuscoDrawingUrl\}/);
});

test("SEO, brand-page previews/downloads and builds use the same current cover sources", async () => {
  for (const language of ["es", "en"]) for (const page of ["home", "brand", "rules"]) {
    assert.equal(buildSeo(language, page).image, `https://hackatonquipu.com${brandAssets[language].og}.jpg`);
    assert.match(buildSeo(language, page).image, /-chronicle/);
  }
  const source = await readFile("src/BrandPage.tsx", "utf8");
  assert.match(source, /const images = brandAssets\[language\]/);
  for (const image of ["og", "luma"]) for (const format of ["png", "jpg"]) assert.ok(source.includes(`\${images.${image}}.${format}`));
  const scripts = JSON.parse(await readFile("package.json", "utf8")).scripts;
  assert.match(scripts.build, /build-brand\.mjs.*vite build/);
});

test("the website, brand kit and covers share the outlined lockup and chronicle fonts", async () => {
  const logo = await readFile(`public${quipuLogoUrl}`, "utf8");
  assert.ok(logo.includes(palette.clay));
  assert.ok(logo.includes(palette.ink));
  assert.doesNotMatch(logo, /<text/);
  assert.match(await readFile("src/Brand.tsx", "utf8"), /src=\{quipuLogoUrl\}/);
  assert.match(await readFile("src/BrandPage.tsx", "utf8"), /href=\{quipuLogoUrl\}/);
  assert.match(await readFile("scripts/cover-artwork.mjs", "utf8"), /sharp\(`public\$\{quipuLogoUrl\}`/);
  assert.match(await readFile("src/main.tsx", "utf8"), /unifrakturmaguntia[\s\S]*im-fell-english/);
  assert.doesNotMatch(await readFile("src/styles.css", "utf8"), /manrope/i);
});
