import { buildCover, buildQuipuDownload } from "./cover-artwork.mjs";

for (const language of ["es", "en"]) await buildCover("luma", language);
await buildQuipuDownload();
