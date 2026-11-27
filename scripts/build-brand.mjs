import { mkdir, readFile, writeFile, readdir } from "node:fs/promises";
import sharp from "sharp";
import { zipSync } from "fflate";
import { artworkPalette, outlineText } from "./artwork.mjs";
import { brandAssets, quipuLogoUrl } from "../src/brand-assets.ts";
import { buildCover, buildQuipuDownload } from "./cover-artwork.mjs";

sharp.concurrency(2);
const folder = "public/brand/downloads";
await mkdir(folder, { recursive: true });
const palette = await artworkPalette();
const mark = 'M7 9c8 0 22 1 29-3M13 10v12c0 7 12 8 12 1 0-6-12-4-12 3v10M25 9v9c0 7 10 7 10 1V8M25 27v11M35 25v7';
function logo(variant, ink, accent = ink) {
  const symbol = `<path d="${mark}" fill="none" stroke="${accent}" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round"/>`;
  const word = outlineText("Quipu", { size: 38, color: ink });
  const y = (44 - word.height) / 2;
  const width = variant === "symbol" ? 44 : variant === "wordmark" ? word.width + 8 : 50 + word.width + 4;
  const body = variant === "symbol" ? symbol
    : variant === "wordmark" ? `<g transform="translate(4 ${y})">${word.body}</g>`
    : `${symbol}<g transform="translate(50 ${y})">${word.body}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="44" viewBox="0 0 ${width} 44">${body}</svg>`;
}

const primary = logo("lockup", palette.ink, palette.clay);
await writeFile(`public${quipuLogoUrl}`, primary);
await writeFile("public/brand/quipu-symbol.svg", logo("symbol", palette.clay));

for (const variant of ["symbol", "wordmark", "lockup"]) {
  for (const [color, ink] of Object.entries({ black: palette.ink, white: "#ffffff" })) {
    const svg = logo(variant, ink);
    const base = `${folder}/quipu-${variant}-${color}`;
    await writeFile(`${base}.svg`, svg);
    const raster = await sharp(Buffer.from(svg)).resize({ width: variant === "symbol" ? 1024 : 1600 }).png().toBuffer();
    await writeFile(`${base}.png`, raster);
    await sharp(raster).webp({ lossless: true }).toFile(`${base}.webp`);
    await sharp(raster).avif({ quality: 90, effort: 6 }).toFile(`${base}.avif`);
    await sharp(raster).flatten({ background: color === "black" ? palette.paper : palette.ink }).jpeg({ quality: 96, chromaSubsampling: "4:4:4" }).toFile(`${base}.jpg`);
  }
}
await buildQuipuDownload();
for (const kind of ["og", "luma"]) for (const language of ["es", "en"]) await buildCover(kind, language);

const archive = {};
archive["quipu-logo.svg"] = new TextEncoder().encode(primary);
for (const file of [
  "/brand/quipu-illustration.png",
  ...["es", "en"].flatMap(language => Object.values(brandAssets[language]).flatMap(base => [`${base}.png`, `${base}.jpg`])),
]) archive[file.split("/").at(-1)] = new Uint8Array(await readFile(`public${file}`));
for (const name of await readdir(folder)) {
  if (/\.(svg|png|jpg|avif|webp)$/.test(name)) archive[name] = new Uint8Array(await readFile(`${folder}/${name}`));
}
archive["LEEME.txt"] = new TextEncoder().encode(
  "Quipu · Hackatón Global del Quipu 2026\n\nPapel #FFFFFF, tinta #111111 y terracota #AA4935 para el símbolo.\nIM Fell English para la palabra Quipu, títulos y texto; UnifrakturMaguntia para rótulos breves.\nLos SVG contienen trazados; no requieren instalar fuentes. No estirar el logo.\nSVG, PNG, AVIF y WebP: fondo transparente para las variantes de logo.\nJPG: papel para la variante tinta; tinta para la blanca.\nIncluye el dibujo del quipu en PNG transparente y las portadas Open Graph y Luma en español e inglés.\n"
);
await writeFile(`${folder}/quipu-brand-kit.zip`, zipSync(archive, { mtime: new Date(2026, 0, 1) }));
console.log("Exported the primary logo, favicon, 30 alternate logo assets and brand kit.");
