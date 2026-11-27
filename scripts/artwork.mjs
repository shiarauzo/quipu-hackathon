import * as fontkit from "fontkit";
import sharp from "sharp";
import { readFile } from "node:fs/promises";

const fonts = new Map();

/** Outline text with the actual site font; no host-installed font dependency. */
export function outlineText(text, { size = 24, color = "#111111", face = "im-fell-english" } = {}) {
  if (!fonts.has(face)) fonts.set(face, fontkit.openSync(`node_modules/@fontsource/${face}/files/${face}-latin-400-normal.woff2`));
  const font = fonts.get(face);
  const run = font.layout(text);
  let cursor = 0, minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  const paths = [];
  run.glyphs.forEach((glyph, i) => {
    const position = run.positions[i];
    const x = cursor + position.xOffset;
    const path = glyph.path.toSVG();
    if (path) {
      minX = Math.min(minX, x + glyph.bbox.minX);
      maxX = Math.max(maxX, x + glyph.bbox.maxX);
      minY = Math.min(minY, glyph.bbox.minY);
      maxY = Math.max(maxY, glyph.bbox.maxY);
      paths.push(`<path d="${path}" transform="translate(${x} 0) scale(1 -1)"/>`);
    }
    cursor += position.xAdvance;
  });
  const padding = 25;
  const width = maxX - minX + padding * 2;
  const height = maxY - minY + padding * 2;
  const body = `<g fill="${color}" transform="scale(${size / font.unitsPerEm}) translate(${padding - minX} ${padding + maxY})">${paths.join("")}</g>`;
  return { width: Math.ceil(width * size / font.unitsPerEm), height: Math.ceil(height * size / font.unitsPerEm), body };
}

export async function textArtwork(text, options) {
  const { width, height, body } = outlineText(text, options);
  return sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${body}</svg>`)).png().toBuffer({ resolveWithObject: true });
}

/** Recolor without changing logo geometry or the source alpha mask. */
export async function monochromeArtwork(file, width, height, color = "#2c2923") {
  const rgb = [1, 3, 5].map(start => Number.parseInt(color.slice(start, start + 2), 16));
  const { data, info } = await sharp(file).resize({ width, height, fit: "inside" }).toColourspace("srgb").ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    for (let channel = 0; channel < 3; channel++) data[i + channel] = rgb[channel];
  }
  return { data: await sharp(data, { raw: info }).png().toBuffer(), info };
}

/** Covers always use the current website palette, not a second hardcoded theme. */
export async function artworkPalette() {
  const css = await readFile("src/styles.css", "utf8");
  return Object.fromEntries(["paper", "ink", "muted", "clay"].map(name => {
    const value = new RegExp(`--${name}:\\s*(#[a-f\\d]{6})`, "i").exec(css)?.[1];
    if (!value) throw new Error(`Missing artwork color: --${name}`);
    return [name, value];
  }));
}
