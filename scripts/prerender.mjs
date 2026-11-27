import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createServer } from "vite";

// Real static HTML for crawlers, link previews, and visitors without JavaScript.
// This Vite instance uses middleware mode and never opens a listening socket.
const server = await createServer({ server: { middlewareMode: true }, appType: "custom" });
try {
  const { render } = await server.ssrLoadModule("/src/entry-server.tsx");
  const { buildSeo, renderSeoHead, renderSitemap } = await server.ssrLoadModule("/src/seo.ts");
  const { pages, pagePath } = await server.ssrLoadModule("/src/routes.ts");
  const template = await readFile("dist/index.html", "utf8");
  for (const language of ["es", "en"]) {
    for (const page of pages) {
      const html = template
        .replace('lang="es"', `lang="${language}"`)
        .replace('<div id="root"></div>', `<div id="root">${render(language, page)}</div>`)
        .replace(/<!--seo-head:start-->[\s\S]*?<!--seo-head:end-->/, () => renderSeoHead(buildSeo(language, page)));
      const folder = `dist${pagePath(language, page)}`.replace(/\/$/, "");
      await mkdir(folder, { recursive: true });
      const file = `${folder}/index.html`;
      await writeFile(file, html);
      console.log(`Prerendered ${file}`);
    }
  }
  await writeFile("dist/sitemap.xml", renderSitemap());
} finally {
  await server.close();
}
