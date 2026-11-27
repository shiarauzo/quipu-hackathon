import sharp from "sharp";
import { writeFile } from "node:fs/promises";
import { artworkPalette, monochromeArtwork, textArtwork } from "./artwork.mjs";
import { brandAssets, quipuArtworkUrl, quipuDrawingUrl, quipuLogoUrl } from "../src/brand-assets.ts";

sharp.concurrency(2);

export async function renderCover(kind, language) {
  const og = kind === "og";
  const es = language === "es";
  const width = og ? 1200 : 1600, height = og ? 630 : 1600;
  const palette = await artworkPalette();
  const layers = [];
  const title = await sharp(`public${quipuLogoUrl}`, { density: 360 })
    .resize({ width: og ? 390 : 520 }).png().toBuffer({ resolveWithObject: true });
  layers.push({ input: title.data, left: og ? 55 : Math.round((width - title.info.width) / 2), top: og ? 112 : 135 });

  async function text(value, size, left, top, color = palette.ink, centered = false, face = "im-fell-english") {
    const image = await textArtwork(value, { size, color, face });
    layers.push({ input: image.data, left: centered ? Math.round(left - image.info.width / 2) : left, top });
  }

  const quipu = await sharp(await renderChronicleDrawing()).resize({ width: og ? 535 : 1140, height: og ? 405 : 740, fit: "inside" }).png().toBuffer({ resolveWithObject: true });
  layers.push({
    input: quipu.data,
    left: og ? 600 + Math.round((535 - quipu.info.width) / 2) : Math.round((width - quipu.info.width) / 2),
    top: og ? 65 + Math.round((365 - quipu.info.height) / 2) : 540 + Math.round((740 - quipu.info.height) / 2),
  });
  await text(es ? "Hackatón Global del Quipu" : "Global Quipu Hackathon", og ? 36 : 48, og ? 70 : 800, og ? 275 : 378, palette.ink, !og);
  await text(es ? "27–29 nov 2026" : "Nov 27–29, 2026", og ? 23 : 28, og ? 70 : 800, og ? 336 : 452, palette.ink, !og);
  await text(es ? "Cusco, Perú + online" : "Cusco, Peru + online", og ? 23 : 26, og ? 70 : 800, og ? 372 : 500, palette.muted, !og);

  // The same source logos, sizing ratios and group separation in both formats.
  const scale = width / 1200;
  const footerY = og ? 558 : 1480;
  const labelY = og ? 492 : 1385;
  for (const [file, maxWidth, maxHeight, centerX] of [
    ["inkalab-logo.webp", 174, 65, 152],
    ["proyecto-quipu-logo.webp", 62, 66, 350],
    ["khipu-logo.webp", 183, 56, 550],
    ["arandano-white.svg", 174, 62, 760],
    ["khipux-logo.webp", 185, 55, 1045],
  ]) {
    const image = await monochromeArtwork(`public/partners/${file}`, Math.round(maxWidth * scale), Math.round(maxHeight * scale), palette.ink);
    layers.push({ input: image.data, left: Math.round(centerX * scale - image.info.width / 2), top: Math.round(footerY - image.info.height / 2) });
  }
  await text(es ? "Organizan" : "Organized by", og ? 20 : 26, 450 * scale, labelY, palette.ink, true, "unifrakturmaguntia");
  await text(es ? "Con el apoyo de" : "With support from", og ? 20 : 26, 1045 * scale, labelY, palette.ink, true, "unifrakturmaguntia");
  const dividerX = Math.round(920 * scale);
  layers.push({
    input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><path d="M24 24 Q${width / 2} 18 ${width - 24} 24 Q${width - 18} ${height / 2} ${width - 24} ${height - 24} Q${width / 2} ${height - 18} 24 ${height - 24} Q18 ${height / 2} 24 24Z M48 ${labelY - 18}H${width - 48} M${dividerX} ${labelY - 18}V${footerY + 40}" fill="none" stroke="${palette.ink}" stroke-width="${og ? 2 : 3}"/></svg>`),
    left: 0, top: 0,
  });
  const png = await sharp({ create: { width, height, channels: 3, background: palette.paper } })
    .composite(layers).removeAlpha().png().toBuffer();
  const jpg = await sharp(png).jpeg({ quality: 90, chromaSubsampling: "4:4:4", mozjpeg: true }).toBuffer();
  return { png, jpg, width, height };
}

export async function buildCover(kind, language) {
  const { png, jpg, width, height } = await renderCover(kind, language);
  const bases = [
    `public${brandAssets[language][kind]}`,
    `public/brand/quipu-${kind}-identity${language === "en" ? "-en" : ""}`,
    `public/brand/quipu-${kind}-paper${language === "en" ? "-en" : ""}`,
  ];
  if (kind === "og" || language === "es") bases.push(`public/brand/quipu-${kind}${kind === "og" && language !== "es" ? "-en" : ""}`);
  for (const base of bases) {
    await writeFile(`${base}.png`, png);
    await writeFile(`${base}.jpg`, jpg);
  }
  console.log(`Exported ${kind} ${language}: ${width} × ${height}, chronicle artwork (PNG + JPG).`);
}

export function renderChronicleDrawing() {
  return sharp(`public${quipuDrawingUrl}`, { density: 180 }).trim({ background: "#00000000", threshold: 0 }).png().toBuffer();
}

export async function buildQuipuDownload() {
  const image = await renderChronicleDrawing();
  await writeFile(`public${quipuArtworkUrl}`, image);
}
