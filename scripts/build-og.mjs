import { buildCover } from "./cover-artwork.mjs";

for (const language of ["es", "en"]) await buildCover("og", language);
