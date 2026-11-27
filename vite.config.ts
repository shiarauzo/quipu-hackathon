import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { compileRulesDocument } from "./scripts/rules-document.ts";
import { pagePath, pages } from "./src/routes.ts";

const rulesSource = fileURLToPath(new URL("./public/bases-y-reglas.md", import.meta.url));
const prerenderedPaths = new Set<string>((["es", "en"] as const).flatMap(language => pages.map(page => pagePath(language, page))));

export default defineConfig({
  plugins: [
    react(),
    {
      name: "rules-document",
      resolveId(id) {
        if (id === "virtual:rules-document") return "\0virtual:rules-document";
      },
      async load(id) {
        if (id !== "\0virtual:rules-document") return;
        this.addWatchFile(rulesSource);
        const document = compileRulesDocument(await readFile(rulesSource, "utf8"));
        return `export default ${JSON.stringify(document)};`;
      },
    },
    {
      name: "prerendered-page-routes",
      configureServer(server) {
        server.middlewares.use((request, _response, next) => {
          const url = new URL(request.url ?? "/", "http://localhost");
          const path = url.pathname.replace(/\/$/, "") || "/";
          if (prerenderedPaths.has(path) && path !== "/") {
            request.url = `/${url.search}`;
          }
          next();
        });
      },
      configurePreviewServer(server) {
        server.middlewares.use((request, _response, next) => {
          const url = new URL(request.url ?? "/", "http://localhost");
          if (prerenderedPaths.has(url.pathname.replace(/\/$/, ""))) {
            request.url = `${url.pathname.replace(/\/$/, "")}/index.html${url.search}`;
          }
          next();
        });
      },
    },
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: (id) => id.includes("/node_modules/")
          ? (id.includes("gsap") ? "animation" : "vendor")
          : undefined,
      },
    },
  },
});
