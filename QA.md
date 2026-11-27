# Verification

## Chronicle identity

- Resources, Bases and Marca use the landing's print typography and ink
  frame. Brand specimens document IM Fell English, UnifrakturMaguntia and the
  paper/ink/terracotta palette. The logo retains the knot mark and uses
  outlined IM Fell lettering.
- The drawing shown on the landing is also the downloadable transparent PNG
  and cover artwork. The brand page features that drawing and the existing
  Cusco map with attribution. Localized OG and Luma exports and the ZIP were
  regenerated; old cover URLs remain aliases.
- Chromium checked six routes at 320, 390, 901 and 1440 CSS pixels, with no
  page or header overflow. The six-route HTTP verifier checked download bytes.

## Huánuco displayed totals

- The diagram calculates its subtotals from the unchanged reference CSV:
  `(800 + 700) + 500 = 2,000` and `(800 + 580) + 500 = 1,880`.
  Both rules pages distinguish those sums from the nominal historical
  division into four waranqas and link to public historical sources.
- The six-route verifier checks both equations and rejects private material
  references. The original corpus downloads and rules document are unchanged.

## Participant reference and first query

- All 28 cord identifiers, Ascher colors and values in the QU10001 download
  match the supplied reference record.
- The Puruchuco starter query was run against the supplied SQLite database.
  It returned eight rows, including value 1 on cord 1 and NULL with
  `sin_nudos_registrados` on cord 2. The official dataset is unchanged.
- Production build, 64 tests and six local route checks passed, including
  byte parity of the reference CSV. Both rules pages expanded all 28 table
  rows in Chromium at 320, 390 and 1440 CSS pixels without page overflow.

## Huánuco model guide

- The Spanish and English home pages introduce the Huánuco reconstruction
  before the three research questions. The rules pages provide the full guide
  and link it to the questions and dataset. The official Markdown is unchanged.
- The guide distinguishes the historical document, the reconstruction, and
  the archaeological corpus. It presents the mirrored sums as a reference
  case, not a universal rule or a translation.
- Production build, 63 tests and all six local HTTP route checks passed.
  Chromium checked the model anchor, mirrored equations, and page/header
  overflow across four routes at 320, 390, 901 and 1440 CSS pixels.

## Challenge resources — 2026-11-23

- The bilingual landing and rules pages share a resources section; dates
  remain last on the landing. The public copy links to section 8 of the rules
  and the original repository, not the internal meeting.
- Matched CSV rows to the SQLite challenge view by `cuerda_uid` (37,526),
  comparing all columns with empty CSV fields mapped to SQL NULL and numeric
  fields compared by value. SQLite `PRAGMA quick_check` passed.
- ZIPs preserve the supplied datasets and Spanish README byte for byte and
  include the MIT notice from SQLite metadata. Both fit the 25 MiB Pages
  limit. The referenced `verificacion.json` was not supplied.
- Production build, 63 tests and the six-route local HTTP verifier passed,
  including byte comparisons for all four resource downloads. In-app
  Chromium checked both languages on landing and rules at 320, 390, 768
  and 1440 CSS pixels for resource anchors, download links and overflow.
  Agent-browser could not launch with the host Chromium sandbox policy.
- No hosted preview or deployment was created pending confirmation of
  public downloads under section 8.

## Unified Quipu identity — 2026-11-19

- Header, footer, brand page, OG and Luma use the same primary SVG, with
  terracotta knot and outlined Manrope lettering. The favicon and monochrome
  variants share the same knot geometry. Both layouts use paper and ink
  backgrounds and the website ships only Manrope, on a shared type scale.
- The interactive canvas, static landing fallback, PNG download and both
  localized cover formats use the same stroke renderer. The covers show a
  still of the multicolor landing illustration, not the previous 3D model.
  Partner artwork is unchanged. Existing cover URLs return the new artwork.
- Production build, 62 tests and six-route local HTTP checks passed. The
  brand routes keep 37 verified downloads per locale. Chromium checked all
  six routes at 320, 390, 768 and 1440 CSS pixels: headings clear of the
  header, no horizontal overflow, Manrope active and imagery decodes.
  The landing canvas rendered nontransparent pixels. See
  `docs/screenshots/quipu-identity-landing.jpg` and
  `docs/screenshots/quipu-identity-brand.jpg`.

Latest behavior is recorded under **Paper-theme OG and brand artwork —
2026-11-19** below. Earlier entries are historical, including draft labels and
the previous native disclosure/footer implementation.

Copy follow-up: approval/version status is now internal only. Visitor copy,
metadata and downloads say "las bases", with no status badge or version row.
Regression tests preserve the rest of the source wording and reject internal
approval phrases in both languages. All 52 tests and the production build pass;
all six built HTML pages pass neutral-copy checks.

2026-11-15 · Node 24.21.0 · pnpm 9.15.4 · Vite 8.3.8.

## Passed

- Production build prerenders Spanish and English HTML.
- Eighteen Node tests: translations, approved navigation labels, registration,
  prizes, routes, partner artwork, thirty logo files, ZIP, Luma cover and SEO.
- Production browser: Three.js renders one canvas, with no hydration errors.
- ES/EN control updates copy, URL and document language.
- Theme control switches between monochrome dark/light palettes, updates the
  material, and persists its selection.
- Mobile layout at a 390 × 844 iframe viewport: real media queries, no horizontal
  overflow, readable centered hero and visible registration button.
- Pause control changes state and stops the animation loop.
- Induced WebGL context loss displays the SVG fallback without losing content.
- Registration links target the official Luma listing.
- Link arrows are hidden at rest and visible on hover; buttons contain no arrow.
- Four organizers and a separate KHIPUx supporter row use local original assets.
- Lighthouse accessibility, best practices and SEO: 100.
- `/brand` and `/en/brand` serve their own prerendered HTML (not the home SPA
  fallback). Production-build browser `/brand` has no hydration errors.
- All thirty logo download URLs return the correct image types with nonempty
  bodies. The ZIP contains thirty logo files and usage notes.
- Luma cover is 1600 × 1600, PNG and JPG, using the exported actual 3D model.
- Organizer grid has no overflow at 320, 390, 768 or 1280 CSS pixels.

## Scope

The browser checks use the OpenCode in-app Chromium browser. The server-side
agent-browser launch failed with “No usable sandbox”; no security settings were
weakened. Mobile screenshots are viewport checks, not physical-device tests.
OS-level reduced-motion changes and physical touch are not device-tested.

Source event details: https://luma.com/20r90p2n.

## OG and SEO follow-up

- Dedicated OG assets in Spanish and English are 1200 × 630, RGB PNG/JPG.
  JPEGs are approximately 64 KB. The 1600 × 1600 Luma artwork is unchanged.
- All four prerendered pages have unique titles and descriptions, absolute
  canonicals, reciprocal `es`/`en`/`x-default` links, full OG/X metadata and
  image dimensions/type/alt text.
- Homepages include Event data, verified dates and venue, organizers and KHIPUx.
  No ticket price, exact time or virtual meeting URL was invented.
- The sitemap lists all four canonical pages with reciprocal language links.
- The preview verification script checks raw HTML, 36 brand resource links per
  locale, images, JSON-LD and social-crawler user-agent responses.
- A fresh in-app browser connection timed out on preview and tab discovery during
  this follow-up. No fresh browser interaction or Lighthouse score is claimed
  for it; the earlier browser results above are from the initial release.

## Free PR preview infrastructure — 2026-11-16

- Cloudflare Pages built Shiara's unchanged commit `45d39ab` successfully and
  posted a successful check plus preview links to PR #1.
- A separate branch push (`bd917ae`) triggered a successful native
  `github:push` preview deployment, independently verifying automation.
- The custom URL
  `https://codex-interactive-quipu-landing-e4a8cf5f.preview.cueva.io`
  resolves over verified HTTPS to the immutable Pages deployment.
- All four prerendered route responses match the corresponding local build.
  JavaScript/CSS, 36 downloads per brand locale, both 1200 × 630 OG images,
  and the sitemap pass HTTP checks.
- The router adds noindex headers, blocks robots, restricts the upstream to
  this Pages project, and strips browser credentials. Regression tests cover
  routing, redirect rewriting, URL validation, stale/fork PR exclusion and
  idempotent PR comment updates.
- All 34 unit tests pass. Actionlint 1.7.12 validates the pinned-action
  workflow. All 66 built site files are byte-identical to the pre-infrastructure
  production checkout build; no landing-page source was changed.
- Fresh agent-browser interaction remains blocked by the host's Chromium
  "No usable sandbox" error. Doctor passed local checks; the isolated daemon
  was closed. No sandbox bypass or fresh browser acceptance is claimed.

## Production domain migration — 2026-11-17

- Primary origin is `https://hackatonquipu.com`. Shared SEO, sitemap, robots
  and both locale-specific social image URLs use it.
- A regression test rejects the old production origin in generated metadata,
  structured data, sitemap and robots. All 35 tests and the production build
  pass. The raw-HTTP verification script passes on the local production build.
- Spaceship DNS is managed with Doomain. Vercel reports both apex and `www`
  verified/configured correctly, with HTTPS validated at the Vercel destination.
- Migration changes metadata and domain configuration, not layout/content or
  Shiara's open PR. Custom PR-preview hostname routing is unchanged.

## Rules page — based on main `575f694`

- New Spanish `/bases` and English-navigation `/en/rules` pages preserve the
  supplied Spanish document. Both hero/prizes links point to the local page.
- The downloadable Markdown is byte-identical to the attachment (SHA-256
  `960c562a213c854f57c225c94a6ee3917c68c8d48485bbe0c922e4d366545db5`).
  All 20 sections, 12 tables, three schedule days and three contact links
  are retained, including the original draft status and unresolved details.
- All 42 tests pass. The production build prerenders six pages; local HTTP
  checks verify headings, locale-specific SEO, all downloads, the original
  Markdown, six sitemap entries and 18 language alternates.
- In-app browser: landing rules button opens `/bases` in the same tab; rules
  show 20 sections and 12 tables, with no hydration/console errors or horizontal
  overflow at the observed 888 × 804 viewport. Actual desktop capture:
  `docs/screenshots/rules-desktop.png`.
- A real 390 × 844 iframe viewport exercises mobile media queries: desktop
  contents hidden, native mobile disclosure opens all 20 links, wide tables
  scroll within their containers, and the document has no horizontal overflow.
  Clicking EN loads `/en/rules`, with English document language/navigation,
  Spanish article language, all 20 sections and the Spanish-source notice.
  These are viewport checks, not physical-device/touch testing.
- A mobile screenshot was blocked by the desktop visibility requirement; no
  security/visibility bypass was attempted. No fresh Lighthouse score claimed.
- Draft content was not silently reconciled: pitch 5+3 versus 3+2, all teams
  versus ten presenting teams, and conflicting formation/judging/awards times
  remain as supplied. Its 22 November registration date also differs from the
  existing homepage SEO's 25 November date; organizer confirmation is needed.

## Design corrections — 2026-11-17

- Shared floating header and expanded event/resources/contact footer on all six
  routes. Neutral navigation and page-preserving ES/EN links restore brand
  discoverability; the brand page retains all 36 downloads and original artwork.
- Removed heading eyebrows, button arrows, track radio inputs, selection state,
  decorative numbering and icons. Research questions are plain articles with
  thin row separators. Dates sit below the hero heading. FAQ and prize details
  are restored from the existing bilingual content, not rewritten event policy.
- Link arrows reserve their space while hidden, appearing on hover (fine
  pointers), keyboard focus or active interaction. Observed brand-download arrow
  opacity is 0 at rest and 1 after a real Tab key gives keyboard focus.
- All 46 tests pass; production build and six-route HTTP verification pass.
  The verifier checks shared navigation/footer, text-only buttons, informational
  tracks, FAQ, source fidelity, metadata and all 36 brand downloads per locale.
- In-app Chromium measured all six routes at 320, 390, 768 and 1440 CSS pixels:
  no horizontal overflow, no button arrows, mobile/desktop navigation switches
  correctly, and page headings remain below the floating header.
- At 390 × 844, both hero actions fit and remain visible. Native menu disclosure
  opens with Enter and closes with Escape, restoring summary focus. DOM-driven
  checks also verify outside-pointer dismissal, FAQ expansion, rules language
  navigation and mobile navigation to the brand page. Console errors: none.
- Visual acceptance remains incomplete: current screenshot capture is blocked by
  the visible-desktop-window requirement, and native pointer click returned
  `UnknownVizError`. No fresh screenshot, hover-pointer or physical touch-device
  acceptance is claimed. `docs/screenshots/rules-desktop.png` is historical
  evidence of the earlier rules implementation, not this updated header/layout.
- Server-side agent-browser cannot launch sandboxed Chrome (`No usable sandbox`);
  doctor reports the browser installed. No sandbox bypass was attempted.

## Approved bases, shadcn and event sections — 2026-11-18

- Organizer confirmed these are the latest approved bases. Corrected the stale
  publication status in the source, rules header and ES/EN metadata. The download
  matches the rendered source. Regression test restores the old status and
  ignores the new final newline to verify the original document hash: no other
  supplied wording changed. The registration deadline is consistently 22 November
  in FAQ, SEO and the final dates section.
- Local shadcn/ui Button, DropdownMenu and Accordion adaptations replace custom
  CTA markup, the handwritten mobile-menu handlers and native disclosures.
  Radix owns keyboard/focus/dismiss behavior; existing CSS tokens preserve the
  design without a Tailwind reset. CTA buttons still have no arrows.
- Countdown is the second section. It targets the approved 27 November check-in
  at 09:00 America/Lima, not a guessed midnight or the visitor's timezone.
  Stable placeholder markup prevents hydration drift. The clock ticks in the
  browser, uses tabular numerals and does not announce every second. Unit tests
  cover UTC conversion, subsecond rollover and live/ended states without negatives.
- Added a dedicated Bases section after prizes with a page CTA and approved
  download. Dates are the final main section, after partners. Removed contacts
  and the promotional closing section from the footer; event/resource links stay.
- All 51 tests pass. Production build prerenders six routes, with separate app,
  animation and vendor chunks. HTTP verifier checks section order, shared shadcn
  controls, approved status, no footer contacts, download fidelity and 36 brand
  downloads per locale, as well as SEO and social-crawler responses.
- In-app Chromium measurements: six routes × 320/390/768/1440 CSS pixels, with no
  page overflow, no CTA arrow SVGs, correct responsive navigation and headings
  below the floating header. Both rules routes show `Bases aprobadas`.
- DOM-driven browser interactions: menu opens from an ArrowDown event, selecting
  Bases changes the hash and dismisses it; Escape dismisses and restores trigger
  focus. FAQ expands with its answer. Mobile rules contents expands to 20 links.
  No console/hydration errors observed.
- Fresh visual/native-pointer acceptance remains blocked by desktop visibility.
  Screenshot fails after focus. Native key input did not open the Radix menu in
  the hidden window, while DOM keyboard events did; no physical keyboard/touch
  claim is made. Awaiting requestAnimationFrame also stalls in the hidden window,
  so observations were read on subsequent calls instead. The timed-out pending
  evaluation was inspected and canceled by navigation before testing continued.

## Updated registration and afternoon schedule — 2026-11-18

- Synced the supplied updated rules: registration closes 25 November; Friday
  check-in runs 17:30–18:30, followed by kickoff at 18:30. Removed the superseded
  Friday morning activities, updated Alejo Rojas's 19:00 talk and Saturday's
  10:30 Etnohistoria / 12:30 Computación Inka talks. Also synced the supplied
  tagline, eligibility wording, publication incentives and contact line.
- Kept the existing public-copy direction: no version/draft/approval badge or
  row, despite the supplied text retaining an internal draft row. Did not
  silently reconcile the unchanged pitch-duration / presentation conflicts.
- Countdown target is `2026-11-27T17:30:00-05:00` (22:30 UTC). FAQ, dates section
  and metadata use the same updated times/deadline in ES and EN. The updated
  Markdown hash is
  `1998040d321b22098804bb18ed0b7d743646bb2682c35ca1ca57e57e18e17be7`.
- All 54 tests pass, including a regression that Friday at 09:00 still has
  8 hours 30 minutes remaining, plus exact Friday/Saturday schedule checks.
  Production build prerenders six routes. All six local HTTP route checks pass,
  including the updated dates, source download, metadata and brand downloads.
  No dependencies or styling changed.
- In-app Chromium: countdown timestamp/label and computed remaining time match
  17:30 Lima; the expanded registration FAQ says 25 November. At 390 × 844,
  English home and both rules routes have no page overflow. Both rules routes
  retain all 20 sections, show the updated tagline and start Friday's table at
  17:30–18:30. Console/hydration errors: none observed. No fresh screenshots or
  physical-touch acceptance are claimed.

## Paper-theme OG and brand artwork — 2026-11-19

- Reproduced against live production: ES/EN OG JPEGs and the Luma PNG match the
  old source files, with corner RGB `[17, 17, 17]`. The cause was the old dark
  theme hardcoded in both generators, not a failed image decode.
- One shared cover renderer now uses current CSS paper/ink/terracotta tokens,
  outlined Manrope body text, and the unchanged wordmark/partner geometry.
  Both OG and Luma have localized ES/EN PNG/JPEG pairs; builds regenerate both.
- Metadata, brand-page previews and downloads share `src/brand-assets.ts`.
  Fresh `*-paper*` URLs avoid reusing the retired dark image URLs. Existing
  direct OG/Luma URLs remain byte-identical aliases of the corrected artwork.
  This does not purge a social platform's already-cached page preview.
- The transparent 3D download now matches the covers' terracotta material and
  retains the exact original alpha geometry/shading. The original white source,
  all thirty original logo exports and the ZIP are preserved unchanged. White
  logo specimen backgrounds remain dark intentionally for contrast.
- All 61 tests pass, including fresh-render background checks, opaque/nonblank
  cover content, PNG/JPEG parity, localized sources, legacy aliases, all thirty
  logo-format geometry/color comparisons and ZIP byte-for-byte parity.
  Production build and six-route local HTTP checks pass; the verifier also
  checks actual image colors, preview/metadata identity, and download bytes.
- In-app Chromium: all eight images decode on both brand routes at 320, 390,
  768 and 1440 CSS pixels, with 36 downloads per locale and no page overflow.
  Canvas sampling confirms paper RGB corners for both covers. OG preview URL
  matches metadata, and English Luma uses its English artwork. Console errors:
  none observed. These are viewport checks, not physical-touch tests.
- Fresh screenshot capture succeeded after tab focus in this unit:
  `docs/screenshots/brand-og-paper.jpg` is the actual brand page. Export contact
  sheet and before/after artwork are `brand-covers-paper.jpg` and
  `og-before-after.jpg` in the same directory. All four cover exports were
  visually inspected; no AI image generation or logo reconstruction was used.
