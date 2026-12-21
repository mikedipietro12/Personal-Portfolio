# Personal-Portfolio

A personal portfolio site built with Astro and hosted as a static site.

## Standalone identity
This site is its own thing. **Do not reuse anything from DiSimulations**: no CSS, tokens, components, AGENTS.md rules,
taste documents or visual language. The look comes only from this project's designpowers work and `design/references/`.

## Design process: designpowers
- Design work runs through designpowers, from the sibling repo `../designpowers/`.
  Entry point: `../designpowers/skills/using-designpowers/SKILL.md`. Skills live in `../designpowers/skills/`,
  agents in `../designpowers/agents/`. Read them from there; don't copy them in.
- Before discovery and taste work, read `design/ideas/` and look at every image in `design/references/`.
- Save designpowers artefacts to `design/designpowers/<briefs|taste|strategy|plans|reviews>/YYYY-MM-DD-name.md`.
  `design-state.md` and `DESIGN.md` live at the repo root.
- Principles and voice go in `design/principles/`.

## Where things go
- `design/` is never shipped. `design/references/` is inspiration only.
- Site images: `src/assets/images/programs/` (screenshots) and `src/assets/images/illustration/` (JPEGs). Use `astro:assets`.
- **All outside links, panel copy and settings live only in `src/config/site.ts`** (links, `panels`, `memoryCenter`,
  `soevSeasons`, `designPaths`, `writingSections`, `postsPerSection`, `writingFarewell`). Never hard-code them.
- Homepage plaque: `src/components/plaque/` (Plaque, MemoryCenter, Panel, previews/: the Design & Art panel sketches each website with `SiteSketch`, drawings keyed by project `id`; the Art column shows plain squared stacks, each top sheet a frame holding one small black shape), styles in `src/styles/plaque.css`,
  wall and plate values (pale wall, white acrylic plate filling the screen, soft light) in `tokens.css`,
  behaviour in `src/scripts/plaque.ts` (open on hover/focus/tap, click-grow door, SOEV slide-into-place, bfcache reset).
  Other walls, plates, mounts and lights to compare at `/lab/plaque-wall`.
- Writing reveal (homepage): the first time a visitor opens Writing in a visit (sessionStorage), each section starts under
  a picture that is destroyed to show it (GENES ring spins and flings its squiggles off; INS(oev)IDE Shy1 wobbles and pops
  into jelly chunks; DiPartures drawing in a frame, his head opens like a box and symbols come out). Contents fade in once
  every picture has gone. Pictures: `template[data-cover]` in `WritingPreview.astro`, keyed by section slug; art in
  `src/assets/images/illustration/writing/` (line drawings traced to SVG and fetched after load). Behaviour in
  `src/scripts/writing-reveal.ts`, animations in `src/scripts/writing-reveal-fx.ts` (picks + shared helpers only; the
  unpicked options live in `src/lab/writing-reveal-options.ts` so they stay out of the bundle). Pace: `--pace-writing-reveal`.
  Keyboard focus in the panel ends it at once; reduced motion crossfades. Compare options at `/lab/writing-reveal`.
- Writing posts come from Substack's RSS at build time (`src/lib/substack.ts`). Substack blocks GitHub Actions, so each
  successful local build saves the posts to `src/data/substack/<section>.json` (committed), and the live build falls
  back to those. To get new posts onto the live site, run `npm run build` locally and commit the updated JSON.
- Design & Art pages: `/design` and `/art`, both built by `src/components/SectionPage.astro` under a static
  `SectionBar` (tag colour, "MIKECLDI: DESIGN" / "MIKECLDI: ART"; both << at the left edge and MIKECLDI link home). Their contents are round 2.
- Contact: a small red tab with CONTACT in plain white text (`src/components/plaque/ContactPlate.astro`, styles in `plaque.css`)
  drops down under the plaque while the red slab is hovered or focused; wide touch screens tap the slab (`data-contact`,
  set in `plaque.ts`); phones show it under the stack all the time. Two copies (hang / stack), one hidden by CSS.
  Clicking grows it into `/contact` (`src/pages/contact.astro`): red `SectionBar`, a commissions placard with the address
  and a copy button, and a form posting to FormSubmit (same inbox alias as Atomic Simulations). Address, endpoint and copy live in `contact` in `site.ts`; with no
  endpoint the live build hides the form (the dev server shows it with a note).
- Art page: a table of stacks (`src/components/art/ArtTable.astro`, `src/scripts/art-table.ts`, `src/styles/art-table.css`),
  fed by `artWorks` in `site.ts` (first piece = the finished work on top; images in `src/assets/images/illustration/`).
  Drawer spread, squared stacks, loosely laid out: large stacks in rows shared out evenly, spaced by each stack's real
  size (sheets + label), each nudged off its spot by a seeded amount that never closes a gap. List order reads
  top-left to bottom-right. A drawer opens just under its stack and the page scrolls to centre it. Table labels are
  titles only.
  With `artWorks` empty, `/art` shows its stand-by line.
  Original art files live in `design/art-source/` (never served, and git-ignored, so local only; a subfolder = one
  project with several pieces).
  Export web-sized JPEGs from there into `src/assets/images/illustration/`; don't point `astro:assets` at the originals.
- Restyling happens in `src/styles/tokens.css`. Components only use the token variables.
- Taste tests live in `src/lab/` and are served by `src/pages/lab/[test].astro` under `npm run dev` only (e.g.
  `/lab/art-table`); production builds make no `/lab` pages. Their placeholder data stays in the lab file.

## Motion
Quiet drawer glide (taste profile): opens over 600ms, closes over 420ms. Use the motion tokens in `tokens.css`. Honour `prefers-reduced-motion` with quick
crossfades (user decision). Note: the CSS minifier rewrites `500ms` as `.5s`, so any JS that reads duration tokens must
handle both units.

## Commands
- `npm run dev`: local site at http://localhost:4321 that reloads on save
- `npm run build`: production build into `dist/`
- `npm run preview`: serve the built site
