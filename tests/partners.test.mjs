import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { readFile } from "node:fs/promises";

test("organizer display files keep the original artwork dimensions after transparent trim", async () => {
  for (const name of ["inkalab", "proyecto-quipu", "khipu"]) {
    const { info } = await sharp(`public/partners/${name}.png`).trim().toBuffer({ resolveWithObject: true });
    const display = await sharp(`public/partners/${name}-logo.webp`).metadata();
    assert.equal(display.width, info.width, name);
    assert.equal(display.height, info.height, name);
    assert.ok(display.hasAlpha, name);
  }
});

test("KHIPUx lockup is wide, transparent, and retains its full x", async () => {
  const image = sharp("public/partners/khipux-logo.webp");
  const { width, height, hasAlpha } = await image.metadata();
  assert.ok(width > height * 5);
  assert.ok(hasAlpha);
  const { data, info } = await image.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let visiblePixelsOnRight = 0;
  for (let y = 0; y < info.height; y++) {
    for (let x = Math.floor(info.width * 0.9); x < info.width; x++) {
      if (data[(y * info.width + x) * 4 + 3] > 128) visiblePixelsOnRight++;
    }
  }
  assert.ok(visiblePixelsOnRight > 100, "the x is present at the right edge");
});

test("Arandano uses its official outlined artwork in both themes", async () => {
  for (const mode of ["white", "ink"]) {
    const svg = await readFile(`public/partners/arandano-${mode}.svg`, "utf8");
    assert.match(svg, /<path/);
    assert.doesNotMatch(svg, /<text/);
  }
});
