import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { unzipSync } from "fflate";
import sharp from "sharp";
import { artworkPalette } from "../scripts/artwork.mjs";
import { brandAssets, quipuArtworkUrl } from "../src/brand-assets.ts";

const folder = "public/brand/downloads";
const variants = ["symbol", "lockup", "wordmark"];
const colors = ["black", "white"];
const formats = ["svg", "png", "jpg", "avif", "webp"];

test("all thirty logo exports exist and decode, with outlined SVGs", async () => {
  for (const variant of variants) {
    for (const color of colors) {
      for (const format of formats) {
        const file = `${folder}/quipu-${variant}-${color}.${format}`;
        const metadata = await sharp(file).metadata();
        assert.ok(metadata.width > 0 && metadata.height > 0, file);
        if (format === "svg") {
          const svg = await readFile(file, "utf8");
          assert.match(svg, /<path/);
          assert.doesNotMatch(svg, /<text/, "portable SVGs must not require installed fonts");
        }
        if (["png", "avif", "webp"].includes(format)) assert.equal(metadata.hasAlpha, true, file);
        if (format === "jpg") assert.equal(metadata.hasAlpha, false, file);
      }
    }
  }
  assert.equal((await readdir(folder)).filter(n => /\.(svg|png|jpg|avif|webp)$/.test(n)).length, 30);
});

test("the brand archive contains all logo exports and usage notes", async () => {
  const files = unzipSync(new Uint8Array(await readFile(`${folder}/quipu-brand-kit.zip`)));
  assert.equal(Object.keys(files).length, 41);
  assert.ok(files["LEEME.txt"]);
  assert.deepEqual(Buffer.from(files["quipu-logo.svg"]), await readFile("public/brand/quipu-logo.svg"));
  for (const path of [quipuArtworkUrl, ...Object.values(brandAssets).flatMap(images => Object.values(images).flatMap(path => [`${path}.png`, `${path}.jpg`]))]) {
    assert.deepEqual(Buffer.from(files[path.split("/").at(-1)]), await readFile(`public${path}`));
  }
  for (const variant of variants) for (const color of colors) for (const format of formats) {
    const name = `quipu-${variant}-${color}.${format}`;
    assert.ok(files[name]);
    assert.deepEqual(Buffer.from(files[name]), await readFile(`${folder}/${name}`), `${name}: ZIP matches individual download`);
  }
});

test("all logo formats preserve the same geometry, color and readable inverse backgrounds", async () => {
  const palette = await artworkPalette();
  for (const variant of variants) for (const color of colors) {
    const background = color === "black" ? palette.paper : palette.ink;
    async function pixels(format) {
      return sharp(`${folder}/quipu-${variant}-${color}.${format}`)
        .flatten({ background }).resize(256, 128, { fit: "contain", background }).removeAlpha().raw().toBuffer();
    }
    const reference = await pixels("svg");
    for (const format of ["png", "jpg", "avif", "webp"]) {
      const raster = await pixels(format);
      const difference = raster.reduce((sum, value, index) => sum + Math.abs(value - reference[index]), 0) / reference.length;
      assert.ok(difference < 8, `${variant}/${color}/${format}: must match SVG artwork, got ${difference}`);
    }
  }
});

test("Luma cover is square and the exported 3D artwork is transparent", async () => {
  for (const format of ["png", "jpg"]) {
    const image = await sharp(`public/brand/quipu-luma.${format}`).metadata();
    assert.equal(image.width, 1600);
    assert.equal(image.height, 1600);
  }
  const quipu = await sharp("public/brand/quipu-3d.png").metadata();
  assert.equal(quipu.width, 1600);
  assert.equal(quipu.height, 1400);
  assert.equal(quipu.hasAlpha, true);
});
