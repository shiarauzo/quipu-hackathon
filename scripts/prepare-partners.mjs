import sharp from "sharp";

// Trim only transparent outer padding. Do not redraw, stretch, or alter marks.
for (const name of ["inkalab", "proyecto-quipu", "khipu"]) {
  await sharp(`public/partners/${name}.png`)
    .trim()
    .webp({ lossless: true })
    .toFile(`public/partners/${name}-logo.webp`);
}

// The official header includes explanatory copy below the logo. Keep the full
// KHIPUx lockup, including its x, while excluding that separate caption.
const khipuxLockup = await sharp("public/partners/khipux.png")
  .extract({ left: 180, top: 180, width: 840, height: 140 })
  .png()
  .toBuffer();
await sharp(khipuxLockup)
  .trim()
  .webp({ lossless: true })
  .toFile("public/partners/khipux-logo.webp");
