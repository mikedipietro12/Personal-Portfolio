# Design Plan: MIKECLDI Memory Center

> **For agentic workers:** REQUIRED: use designpowers-critique to review completed work against this plan.

**Goal:** replace the placeholder scaffold with the plaque homepage (open on intent, click to grow through) and the Design
section (chooser, Programs & Web Design, Illustration).

**Design direction:** brief `design/designpowers/briefs/2026-12-15-memory-center.md` · strategy
`…/strategy/2026-12-15-memory-center-strategy.md` · taste `…/taste/2026-12-15-memory-center-taste.md`

**Users:**
- Mike (the sharer).
- Visitors from his link, on phone or desktop.
- Across the ability spectrum in the brief: keyboard-only, screen reader, touch, low vision and zoom, dyslexia and
  second-language readers, people who don't know *2001*.

**Agents:**
- design-lead: visual spec, tasks 1–4.
- motion-designer: tasks 5 and 10.
- content-writer: task 14.
- design-builder: builds everything.
- Reviewers: critic, accessibility and heuristic, task 15.

---

## Phase A: Foundation

### Task 1: Apply taste tokens and retire placeholders
**Files:** `src/styles/tokens.css`, `src/styles/global.css`, `src/pages/index.astro`, `src/components/{ProjectCard,ElsewhereCard,Nav}.astro`, `src/content.config.ts`, `src/content/projects/`
- [ ] Replace the colour, type, space and motion tokens with the taste values: white, ink `#161616`, red `#c4161c`, 2px
  keyline, radius 0, no shadows, Futura PT stacks, tracking tokens (`--track-name: 0.45em`, `--track-fine: 0.06em`),
  drawer ease `cubic-bezier(0.22,1,0.36,1)` at 450ms, grow at 500ms.
- [ ] Add the `prefers-reduced-motion: reduce` token overrides (durations → 150ms; motion → opacity only).
- [ ] Remove the placeholder ProjectCard, ElsewhereCard and `projects` collection. Remove the homepage header nav
  (principle 2). Keep `ExternalLink` and the Substack lib.
**Accessibility check:** ink on white 18:1, white on red 6.0:1, red keylines on white 6.0:1. A visible focus ring that is
*not* red-on-red (white outline plus ink offset on the slab).
**Verification:** builds; no leftover radius or box-shadow in the CSS; contrast values re-computed.

### Task 2: Put panels and links in config
**Files:** `src/config/site.ts`
- [ ] Add `links.gradebook` (placeholder) and `links.atomicSimulations = 'https://atomicsimulations.ca'`.
- [ ] Add `soevPreview: 'sketch' | 'live'` (default `'sketch'`) and `soevSeasons`: four `{ label, colour }`, using blue
  `#8edcee`, red `#fd696c`, green `#b2fdb5` and yellow `#ffeea1`. The season pairing can be edited.
- [ ] Add a `panels` array in order: SOEV · Writing · ■ Memory Center · Design. Each panel has `id`, `title`, `finePrint`,
  `plainLine`, `href`, `external`, `preview` kind, and relative width at rest. Copy is placeholder until task 14.
**Accessibility check:** every panel has a `plainLine` that states the destination in sentence case (principle 3).
**Verification:** changing a URL or a title in one place updates the plaque.

## Phase B: Layout (static, closed state)

### Task 3: Plaque layout on desktop
**Files:** `src/components/plaque/{Plaque,Panel,MemoryCenter}.astro`, `src/pages/index.astro`
- [ ] The plaque is a single row floating in white with wide margins, vertically centred in the viewport.
- [ ] Panels use asymmetric widths at rest, echoing the plaque: SOEV wide · Writing narrow · Memory Center · Design.
- [ ] Side panels are 2px red keyline boxes with a consistent gutter and one inner margin token.
- [ ] Memory Center: a solid red slab with a white inner keyline; **M I K E C L D I / M E M O R Y / C E N T E R** in
  Futura PT Bold with wide tracking, and justified fine print below.
- [ ] Side panels at rest: title in wide caps, short justified fine print, and the plain line (left-aligned, Book).
- [ ] Use landmarks: `<main>`, `<h1>` = "MIKECLDI Memory Center" (the slab), one `<h2>` per panel.
**Accessibility check:** reading order follows visual order; spaced caps have the real word in the accessible name
(no letter-by-letter reading: spacing comes from `letter-spacing`, never from spaces); 200% zoom reflows without loss.
**Verification:** desktop screenshot vs reference; VoiceOver reads "MIKECLDI Memory Center, heading level 1" and then the
panels in order.

### Task 4: Phone stack
**Files:** `Plaque.astro` / panel CSS
- [ ] Below ~48rem the plaque stacks top to bottom: Memory Center, SOEV, Writing, Design. Each closed panel shows its title
  and plain line, with a `+` affordance.
- [ ] Use a container query on the plaque rather than a viewport breakpoint, so it also works in narrow desktop windows.
**Accessibility check:** tap targets ≥ 44px tall; no horizontal scroll at 320px; text readable without zoom (plain line ≥ 15px).
**Verification:** screenshots at 375px and 320px.

## Phase C: Interaction

### Task 5: Opening a panel (hover, focus, tap)
**Files:** `src/scripts/plaque.ts`, panel CSS
- [ ] Each side panel's title is a real `<a href>` (the panel link) with `aria-expanded` and `aria-controls` pointing at the
  preview region.
- [ ] **Fine pointer:** `pointerenter` opens; leaving the plaque closes. **Keyboard:** focus inside a panel opens it
  (`focus-within`); `Esc` closes. **Touch / coarse pointer:** the first tap on a closed panel opens it (default prevented);
  an **Enter →** button inside goes through.
- [ ] Drawer slide (desktop): the open panel's `flex-grow` animates up and the others shrink to a minimum that still shows
  their title. The Memory Center shrinks to a compact slab. Preview content fades in 100ms after the panel starts opening.
- [ ] Phone stack: the open panel's height animates (`grid-template-rows: 0fr → 1fr`) and only one is open at a time.
- [ ] Reduced motion: crossfade only, no width or height sweep.
**Accessibility check:** WCAG 1.4.13: the preview stays while the pointer is over it, can be dismissed with Esc, and doesn't
vanish on hover gaps. No hover-only content: everything in a preview is reachable by keyboard and touch. Links inside are
clickable mid-animation.
**Verification:** mouse, keyboard-only (Tab, Shift+Tab, Esc) and touch emulation walkthroughs; the `aria-expanded` state is
announced.

### Task 6: SOEV sketch preview
**Files:** `src/components/plaque/previews/SoevSketch.astro`
- [ ] A simplified drawing of the SOEV homepage: four season rectangles in the SOEV colours (2×2), with its corner nav
  items (Projects / SoEV / Seasons top; Art / Explore / Shop / About bottom) as tiny type in the corners.
- [ ] Pure CSS, no image.
**Accessibility check:** the sketch is decorative (`aria-hidden="true"`); the panel's plain line carries the meaning.
SOEV colours appear only here.
**Verification:** it looks recognisably like SOEV next to a screenshot of seasonsofeastvan.com.

### Task 7: SOEV live preview (try-out)
**Files:** `previews/SoevLive.astro`, `plaque.ts`
- [ ] When `soevPreview = 'live'`: on first open (fine pointer only), inject an `<iframe src="https://seasonsofeastvan.com">`
  behind the sketch. It fades in when loaded and is scaled down to fit (`transform: scale`). Phones keep the sketch.
- [ ] `pointer-events: none`, `tabindex="-1"`, `aria-hidden`, `loading="lazy"`, `referrerpolicy="no-referrer"`.
**Accessibility check:** the iframe never traps focus or announces itself; the sketch shows until the frame loads.
**Verification:** flip the setting, compare both, and flip it back.

### Task 8: Writing preview
**Files:** `previews/WritingPreview.astro` (reuses `lib/substack.ts`)
- [ ] The latest 3 posts as a compact list: title (Book), date as fine print, no images. A fallback line shows when the feed
  or URL is missing.
**Accessibility check:** post links are real links in tab order after the panel link; dates are in `<time>`.
**Verification:** with a test Substack URL, posts render; with the URL blank, the fallback shows.

### Task 9: Design preview
**Files:** `previews/DesignPreview.astro`
- [ ] Two mini keyline boxes, **Programs & Web Design** and **Illustration**, each linking to its page, with one fine-print
  line each.
**Accessibility check:** two real links with clear names; target size ≥ 24px.
**Verification:** keyboard reaches both paths from the open Design panel.

### Task 10: Click to grow through the door
**Files:** `plaque.ts`, panel CSS
- [ ] An unmodified primary click on an open panel (or on Enter →) captures the panel's rect. A fixed "door" layer
  starting at that rect animates to fill the viewport (WAAPI, 500ms, drawer ease), carrying the panel's look: the SOEV
  sketch for SOEV, the keyline box for Writing and Design. Then navigate in the same tab to the panel's href.
- [ ] Ctrl, Cmd, Shift and middle clicks pass straight through (new tab, no animation). No JS means a plain link.
- [ ] Navigation is guaranteed: a timeout navigates even if the animation stalls.
- [ ] On opening a panel, inject `<link rel="preconnect">` for its origin. On `pageshow` with `persisted`, remove the door
  and reset the plaque to closed.
- [ ] Reduced motion: the door fades in (150ms) instead of growing.
**Accessibility check:** the link's real href and name are unchanged (screen readers just follow the link); no focus is
lost into the door layer; Back returns to a usable, closed plaque.
**Verification:** test all three panels; cmd-click opens a new tab; Back from SOEV shows the plaque closed (Safari and
Chrome bfcache).

## Phase D: Design section

### Task 11: Design chooser page
**Files:** `src/pages/design/index.astro`, `src/components/BackToCenter.astro`
- [ ] The page opens looking like the grown Design door: the keyline frame and DESIGN title in wide caps, so the arrival
  feels continuous.
- [ ] Two large keyline paths: **Programs & Web Design** → `/design/programs`, **Illustration** → `/design/illustration`.
- [ ] A **← Memory Center** link back to the homepage, placed top-left, on every inner page.
**Accessibility check:** an `<h1>` per page; the back link comes first in tab order; it is one clear way home (principle 2).
**Verification:** keyboard and screen-reader pass; phone screenshot.

### Task 12: Programs & Web Design page
**Files:** `src/pages/design/programs.astro`, `src/content.config.ts` (a `programs` collection),
`src/content/programs/*.md`, `src/assets/images/programs/`
- [ ] One markdown entry per program (e.g. gradebook, Atomic Simulations): title, summary, screenshots[], a link
  (`links.gradebook` → "Buy the gradebook"; `links.atomicSimulations` → "Visit atomicsimulations.ca"), and body copy.
- [ ] Layout: a keyline box per program with screenshots in a simple row or stack, and the description in Book.
- [ ] Ship two placeholder entries.
**Accessibility check:** every screenshot needs alt text (the schema makes `alt` required); the gradebook screenshots use
made-up student data only (noted in the entry template); link text names the destination.
**Verification:** add a screenshot by dropping in a file and referencing it; the build fails if alt text is missing.

### Task 13: Illustration gallery
**Files:** `src/pages/design/illustration.astro`, `src/assets/images/illustration/`, optional `src/content/illustration.yaml`
- [ ] Automatic gallery: every JPEG in `src/assets/images/illustration/` appears, newest first by filename, optimised by
  `astro:assets`, in a calm keyline grid.
- [ ] Optional `illustration.yaml` adds a title, alt text and year per file. Without it, alt text falls back to the
  filename turned into words (`cat-in-window.jpg` → "Cat in window").
- [ ] Click opens the full image: a plain link to the full-size file to start; a lightbox later if wanted.
**Accessibility check:** the alt-text fallback is flagged as debt until real alt text is written; the grid reflows to
1 column at 320px; images use `loading="lazy"` with width and height (no layout shift).
**Verification:** drop in 3 JPEGs and they appear with no code change.

## Phase E: Content and review

### Task 14: Copy pass (content-writer)
**Files:** `src/config/site.ts`, design pages
- [ ] Write the Memory Center fine print (deadpan, a portfolio of many interests) and each panel's title, fine print
  (deadpan) and plain line (plain, says where it goes). Write the Design and Programs intros and the fallback messages.
- [ ] Keep fine print short (≤ 4 justified lines). Plain lines ≤ 12 words.
**Accessibility check:** the plain lines read at roughly Grade 6–8; nothing depends on knowing *2001*; no eyebrow labels.
**Verification:** user approves the copy; it is logged in `design/principles/voice.md`.

### Task 15: Verify and review
- [ ] Build; take desktop, 375px and 320px screenshots (screenshot checkpoint with the user).
- [ ] Reviewers in parallel: design-critic (against the brief, principles and taste), accessibility-reviewer (axe plus a
  manual keyboard and VoiceOver pass), heuristic-evaluator. Reconcile, fix, then verification-before-shipping.
**Verification:** Lighthouse accessibility 100 and axe 0 violations on all 4 pages; all principles pass critique.

---

## Deferred (tracked, not in this plan)
- Lightbox for illustrations.
- Domain and deploy (`site` and `base` in `astro.config.mjs`, CNAME).
- Analytics for the "sideways curiosity" metric.
