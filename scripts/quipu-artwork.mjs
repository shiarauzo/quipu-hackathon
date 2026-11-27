import sharp from "sharp";
import { createQuipu, drawQuipu } from "../src/quipu-artwork.ts";

/** Record the hero's at-rest strokes as a portable transparent illustration. */
export function quipuSvg() {
  const width = 1200, height = 1000;
  const shapes = [];
  const n = value => Number(value.toFixed(2));
  let path = "", ellipse;
  const pen = {
    strokeStyle: "", globalAlpha: 1, lineWidth: 1,
    beginPath() { path = ""; ellipse = undefined; },
    moveTo(x, y) { path += `M${n(x)} ${n(y)}`; },
    lineTo(x, y) { path += `L${n(x)} ${n(y)}`; },
    quadraticCurveTo(x, y, endX, endY) { path += `Q${n(x)} ${n(y)} ${n(endX)} ${n(endY)}`; },
    ellipse(x, y, rx, ry, rotation) {
      ellipse = `cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" transform="rotate(${n(rotation * 180 / Math.PI)} ${n(x)} ${n(y)})"`;
    },
    stroke() {
      const ink = `stroke="${this.strokeStyle}" stroke-width="${n(this.lineWidth)}" stroke-opacity="${this.globalAlpha}"`;
      shapes.push(ellipse ? `<ellipse ${ellipse} ${ink}/>` : `<path d="${path}" ${ink}/>`);
    },
  };
  drawQuipu(pen, createQuipu(width, height), width, height);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><g fill="none" stroke-linecap="round" stroke-linejoin="round">${shapes.join("")}</g></svg>`;
}

export async function renderQuipu() {
  return sharp(Buffer.from(quipuSvg())).trim().png().toBuffer();
}
