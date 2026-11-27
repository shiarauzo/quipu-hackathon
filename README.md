# Quipu

Spanish-first, bilingual landing page for the
[Hackatón Global del Quipu 2026](https://luma.com/20r90p2n).

## Run

Node 24 and pnpm 9.15.4.

```sh
pnpm install
pnpm dev
pnpm test
pnpm build
pnpm preview
```

The server binds to `127.0.0.1`. Spanish lives at `/`, English at `/en`.
All pages share floating navigation, page-preserving language links and a footer
with event and resource links, without contacts. The landing includes a countdown
as its second section, informational research questions, a dedicated bases
section, FAQ and dates as its final section.
Brand assets live at `/brand` and `/en/brand`.
Rules live at `/bases`, with English navigation at `/en/rules`.
The build prerenders all six pages into static HTML. Deploy `dist/`; no backend
or environment variables are needed.

The preview server maps the extensionless routes to their prerendered index
files. `vercel.json` includes equivalent static rewrites. Other static hosts
must serve `/brand/index.html` for `/brand` and the corresponding English files,
not fall back to the Spanish homepage.

## Rules document

The hero, dedicated bases section and final schedule link to the local rules.
The page includes all
20 numbered sections, the three-day schedule, an anchored contents list, and a
download of the Markdown at `/bases-y-reglas.md`.

`public/bases-y-reglas.md` is the single source. A Vite virtual module compiles
it with the dev-only Markdown parser; no parser ships to visitors. The compiler
turns the source's bold section titles into headings and escapes raw HTML and
unsafe links. Rules stay fully prerendered and readable without JavaScript.

The organizer confirmed these are the latest approved bases on 18 November.
Publication and approval status are internal: the version row and status badge
are omitted from the rendered page and download. Visitor copy simply says
"las bases"; all other supplied wording is preserved.
The English route translates navigation only,
labels the original text as Spanish, and does not invent a legal translation.
Registration copy and SEO follow the updated 25 November deadline. The countdown targets
check-in on 27 November at 17:30 America/Lima (UTC−5), independent of the visitor's
timezone; it handles started/finished states without negative values.

## Shared UI

`src/components/ui/` contains local shadcn/ui Button, DropdownMenu and Accordion
components adapted from the official New York registry. Radix owns keyboard,
focus, disclosure and dismiss behavior. CVA/Slot preserve the Button variant and
`asChild` APIs. The components use the site's existing CSS tokens rather than
adding a Tailwind reset or changing the visual design. All CTA buttons use Button;
FAQ and mobile contents use Accordion; mobile navigation uses DropdownMenu.

## Production domain

The primary website is <https://hackatonquipu.com>, hosted by the existing
personal Vercel `quipu` project. Spaceship hosts DNS, configured with Doomain.
`www.hackatonquipu.com` and `quipu.cueva.io` redirect to the primary domain,
preserving paths and query strings. The bilingual SEO metadata, social image
URLs, structured data, sitemap and robots file use the primary domain.

## Pull request previews

Cloudflare Pages builds branch commits and posts preview links to GitHub PRs,
including collaborators' commits. Custom URLs use
`<branch-name>-<generated-id-short>.preview.cueva.io`. Production stays on Vercel.
See [preview deployments](docs/preview-deployments.md) for the free-plan setup,
branch URLs, limits, and retry instructions.

## Design

Warm fibrous paper, charcoal and terracotta ink, multicolor pencil cords, and
one Manrope type family with a shared display, heading, body and label scale. The landing
flows from the interactive hero through a countdown, informational research
questions, prizes, bases, FAQ, organizers and dates. Floating navigation and a
resource footer connect all six routes.
Dates: November 27–29, 2026, in person or online. Identity assets live in `public/brand/`.

The procedural 2D Canvas quipu draws each strand in several imperfect,
semi-transparent passes over a fixed-step constrained rope simulation. Drag a
cord or brush across the strands; vertical touch movement
remains available for page scrolling. The composition adapts to the canvas
aspect ratio and keeps every loose end in frame. It is an artistic interpretation,
not an archaeological reconstruction. It pauses offscreen, honors reduced motion,
and has a static fallback from the same drawing code. Motion is interaction-driven; the bottom instructions,
scroll cue, and pause control have been removed.

Event data lives in `src/content.ts`; landing copy and track questions live in
`src/App.tsx`. GSAP handles section entrances, respecting reduced motion.
The research questions are informational, not selectable controls.
The registration link goes to the official Luma event. No participant data is collected here.

## Brand exports

`pnpm assets:brand` generates the primary logo: the terracotta knot paired with
an outlined Manrope wordmark in ink. The header, footer, brand page, OG and
Luma all use the same SVG. The favicon uses the same knot. The ZIP includes the
primary SVG plus symbol, full logo and wordmark variants in ink and white:
SVG, PNG, JPG, AVIF and WebP. PNG/AVIF/WebP have transparent backgrounds;
JPG uses the matching paper or ink background.

`pnpm assets:luma` rebuilds 1600 × 1600 Spanish and English covers from the
landing's multicolor quipu and original partner marks. `src/quipu-artwork.ts`
defines the shared strokes for the interactive canvas and the static export.
The brand page's transparent illustration is also the landing fallback.
The older 3D files are retained for existing direct links, not used in new covers.

## Search and sharing

`pnpm assets:og` exports dedicated 1200 × 630 Spanish and English OG artwork in
JPG and PNG. The build regenerates both OG and Luma covers automatically through
`scripts/cover-artwork.mjs`, using the site's current CSS paper/terracotta palette
and outlined Manrope text. The official wordmark and all thirty logo exports
retain their original geometry.

`src/brand-assets.ts` is the shared source for metadata, brand-page previews and
download URLs. The `*-identity*` filenames avoid reuse of cached previous image
URLs; old direct URLs remain byte-identical aliases of the corrected covers.
PNG/JPEG artwork, opacity, colors, logo format geometry and ZIP contents have
regression coverage. Social platforms may still need to recrawl a previously
shared page; changing the metadata does not purge their page-preview caches.

`src/seo.ts` is the shared source for server-rendered and client-updated metadata:
page titles/descriptions, canonicals, reciprocal language alternates, Open Graph,
X cards, Event/WebPage/CollectionPage JSON-LD, and the bilingual sitemap.
The language switch uses crawlable links and preserves modified-click behavior.
Event dates and venue are sourced from Luma; unknown times, ticket prices and
stream URLs are deliberately omitted.

Run `node scripts/verify-preview.mjs <origin>` against the local preview or live
domain to check the raw HTML, images, all downloads, sitemap and crawler responses.
Crawler user-agent checks verify delivery, not a platform's cached preview or
Google indexing/rich-result eligibility.
