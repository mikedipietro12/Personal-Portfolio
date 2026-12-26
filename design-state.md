# Design State: MIKECLDI Memory Center (Personal-Portfolio)

_Last updated: 2026-12-17 by design-builder (plaque hung on a wall: white acrylic, full screen)_

## Brief
- **Problem:** Mike's interests (SOEV, writing, design) live in different places. He needs one front door to share for any of them, where visitors find what they came for in one hover or tap and get curious about the rest.
- **Primary persona:** Mike as the sharer. Visitors arrive from his link, often on a phone, with one interest in mind and a few seconds of attention.
- **Success metric:** any interest is reachable in one hover or tap. Visitors open panels they didn't come for. The homepage is the only link Mike shares.
- **Brief document:** `design/designpowers/briefs/2026-12-15-memory-center.md`

## Personas
_inclusive-personas not yet run. Users and the ability spectrum are captured in the brief (keyboard, screen reader, touch, low vision, dyslexia and second-language readers, people who don't know the film)._

## Design Principles
1. One front door (homepage is the only shared link; every interest is one hover or tap away)
2. The plaque is the menu (no navbar on the homepage; inner pages have one way back)
3. Plain meaning under the plaque-speak (destination always plain and announced; caps on titles only)
4. Open on intent, settle instantly (hover = focus = tap; motion never blocks a click)
- **Strategy document:** `design/designpowers/strategy/2026-12-15-memory-center-strategy.md`

## Taste Profile
- **Emotional target:** museum-label calm (with a deadpan wink in the copy)
- **Quality level:** Production
- **Key references:** HAL 9000 Logic Memory Center plaque; SOEV colours (inside the SOEV preview only)
- **Aesthetic principles:** one red thing; placard spacing; big and tiny, nothing in between; ruled, not rounded; quiet motion
- **Core values:** white `#ffffff` surface, ink `#161616`, signal red `#c4161c` (white on red 6.0:1), 2px red keylines, radius 0, no shadows (except the plaque's own: it hangs on a wall as a white acrylic plate, 2026-12-17)
- **Type:** Futura PT via Adobe Fonts kit `upb2kxo` (Demi still to add); wide-tracked bold caps titles, small caps fine print, sentence-case plain lines ≥15px
- **Motion:** drawer slide ~600ms ease-out; click-grow ~500ms; reduced motion → quick crossfades
- **Anti-references:** template portfolio, techy terminal, busy/maximal, corporate clean
- **Personal rule:** no small caps or mono eyebrow label above a heading
- **Taste document:** `design/designpowers/taste/2026-12-15-memory-center-taste.md`

## Decisions Log

| Date | Agent | Decision | Rationale |
|------|-------|----------|-----------|
| 2026-12-15 | user | Standalone identity; nothing borrowed from DiSimulations | Separate personal site |
| 2026-12-15 | user | Astro static site with GitHub Pages hosting | Fast iteration, hover animation, build-time Substack feed |
| 2026-12-15 | user + discovery | Homepage is a plaque of rectangles: red MIKECLDI / MEMORY / CENTER slab in the centre, side panels SOEV, Writing, Design | The concept, after the HAL plaque reference |
| 2026-12-15 | user + discovery | Hover, focus or tap expands a panel, the others shrink, and a preview appears | Show what's underneath before leaving |
| 2026-12-15 | user + discovery | Phones: stacked plaque, Memory Center on top, tap opens in place, Enter button | No hover on touch |
| 2026-12-15 | user + discovery | Shared links always go to the homepage with the plaque closed; no pre-opened panel links | Curiosity about the other interests is the point |
| 2026-12-15 | user + discovery | Design page has two paths: Programs & Web Design (screenshots, links to buy the gradebook and to atomicsimulations.ca) and Illustration (JPEG gallery) | Showcase, not hosting |
| 2026-12-15 | user + discovery | Writing preview uses the Substack RSS feed | Substack blocks framing (CSP frame-ancestors) |
| 2026-12-15 | user + discovery | Carry over the red slab, red keylines and wide geometric caps; drop the metal texture and hardware | Reference triage |
| 2026-12-15 | user + discovery | Voice: deadpan signage, used playfully | Matches the reference |
| 2026-12-15 | user + strategist | Panel order: SOEV · Writing · ■ Memory Center · Design (phones stack in this order under the Memory Center) | User choice; SOEV takes the wide box |
| 2026-12-15 | user + strategist | SOEV preview is a sketch of its homepage: four colour rectangles (one per season) and its corner nav. A live frame sits behind the `soevPreview` setting to try | ~~Superseded below~~ User wants to try live but doesn't love it as the default |
| 2026-12-15 | user | SOEV colours: blue #8edcee, red #fd696c, green #b2fdb5, yellow #ffeea1 | User-supplied; season pairing is a tunable setting |
| 2026-12-15 | user + strategist | Click makes the panel grow to fill the screen (~0.5s), then navigate in the same tab. All three panels. Design morphs into /design via Astro view transition | User idea; going *through* the plaque |
| 2026-12-15 | strategist | Real `<a href>` underneath; modified clicks open new tab with no animation; JS off still navigates; reset plaque on bfcache return; preconnect on open | Principle 4; no hijacking |
| 2026-12-15 | strategist | Reduced-motion approach left open for taste and motion; DiSimulations rule not carried over | Standalone identity |
| 2026-12-15 | user + taste | Emotional target: museum-label calm | User choice |
| 2026-12-15 | user + taste | Pure white surface; signal red #c4161c | User choice; red keeps distinct from SOEV coral; AA everywhere |
| 2026-12-15 | user + taste | Drawer-slide motion; honour reduced motion with gentle crossfades | User choice |
| 2026-12-15 | user + taste | Futura PT via the user's Adobe Fonts kit | User has Adobe Fonts; Futura is the plaque's face |
| 2026-12-15 | user + taste | Anti-references: template portfolio, techy terminal, busy/maximal, corporate clean | User choice |
| 2026-12-15 | user + taste | Quality level: Production | User choice; refine in later passes |
| 2026-12-15 | user | Taste profile approved; Futura PT ID'd as Bold (titles), Demi (fine print), Book (plain); fine print justified | Close-up of the reference |
| 2026-12-15 | user | Build the homepage first; the Design section comes in round 2 (placeholder /design page for now) | Scope |
| 2026-12-15 | design-builder | DOM order: Memory Center first, CSS places it third on wide screens | h1 introduces the page; focus order still follows SOEV → Writing → Design visually |
| 2026-12-15 | design-builder | Fine print justified except the last line | Fully forced last lines left huge gaps (e.g. "ANY ⟷ COMPARTMENT") |
| 2026-12-15 | design-builder | Panel titles scale with panel width (container units) | WRITING clipped when shrunk |
| 2026-12-15 | user | Open panels widen only; height never changes | "Expand horizontally", like sliding along the plaque |
| 2026-12-15 | user | No small descriptors in the side boxes: closed boxes show only the title. SOEV and Writing titles centred, Design near the bottom | Closer to the HAL plaque. Plain lines kept as screen-reader descriptions; the visible Enter link says where each goes. Override of principle 3's visible plain line (logged as DD-1) |
| 2026-12-15 | user | Box proportions follow the reference: keyline boxes ~42% of slab height, starting 26% down; the slab's white frame lines up with them; slab fine print sits below the frame | Reference layout |
| 2026-12-15 | user | Memory Center name smaller in its frame and centred (no plain line on the slab) | "Fix the ratio of the text to the box" |
| 2026-12-15 | user | SOEV sketch follows the real homepage: 4 portrait tiles in a row with season captions, Projects / SoEV / Seasons on top, Art / Explore / Shop / About below, blue-to-coral gradient, kept at 16:9 | `design/references/02-soev-homepage.png` |
| 2026-12-15 | user | New panel order: SOEV · Design & Art (narrow) · ■ · Writing | Design & Art takes the narrow box beside the slab |
| 2026-12-15 | user | Design & Art closed label is a HAL-style two-part tag: DESIGN (blue #1b6ca8, set right) \| ART (black, set left) | Mirrors the HAL 9000 tag; reverses the earlier "leave the tag" taste call. White text 5.6:1 / 21:1 |
| 2026-12-15 | user | Writing's closed label is justified fine print describing what Mike writes, low in the right box, like the plaque's right panel. When narrowed it swaps to a short WRITING label | Matches the reference's small text. Copy is a placeholder until Mike lists his topics |
| 2026-12-15 | user + builder | Design paths renamed: Design (programs, web design, gradebook) and Art (illustration) | Follows the tag |
| 2026-12-15 | user | MIKECLDI / MEMORY / CENTER forms a square: each line spread letter by letter to one width, block as tall as wide; MIKECLDI tracked tighter; set low in the frame (centre ~60% down) | Matches L O G I C on the plaque. Screen readers get the words, not letters |
| 2026-12-15 | user | DESIGN \| ART tag lettering is outlined (hollow), like HAL 9000 | Reference. 1px stroke, white on blue / light grey on black |
| 2026-12-15 | user | The red slab extends through the top and bottom of the page (desktop); it moves with the drawer | Bar reads as a full-height column. Not in the phone stack |
| 2026-12-15 | user | Substack link set: mikecldi.substack.com. Writing panel shows the latest 3 posts | Feed verified: 20 posts |
| 2026-12-15 | user | Click-grow keeps filling the screen in every direction (not widen-then-open) | Drawer widens; the door is the whole page |
| 2026-12-15 | user | SOEV closed label is SEASONS OF EAST VAN, words spread edge to edge like MAXIMUM RESTRICTED ENTRY; shows SOEV when narrowed | Reference left panel |
| 2026-12-15 | user | SOEV open = only four season rectangles, evenly spaced, filling the panel (no homepage sketch, no title, no Enter on desktop). Click: the rectangles slide into place on a full-screen SOEV homepage sketch, then the real site loads. Live-frame option removed | Phone stack keeps an Enter link |
| 2026-12-15 | user | Design & Art open: the DESIGN \| ART tag slides to the top and stretches across the box, then a column grows down under each half like a bar chart: Design (blue keyline) 'Websites & teaching tools', Art (black keyline) 'Illustrations & Commissions'. No title row or Enter on desktop | Path hover doubles the column's keyline (no red fill) |
| 2026-12-15 | user | Open SOEV rectangles are 2:3 portraits like the photos, pointer cursor on hover | Photo proportions |
| 2026-12-15 | user | Title rectangle (the white MIKECLDI frame) widened: slab rest 4.2 → 5.4, frame inset 3% of the slab; name block held at the same size (~125px of red either side at 1440) | More room either side of the name, like the plaque |
| 2026-12-15 | user | Writing open = three Substack sections side by side (GENES, INS(oev)IDE, DiPartures), each with its latest post; section name links to the section, post links to the post. Fed by `feed?section=<slug>` | Replaces the latest-3 list |
| 2026-12-15 | user | Each Writing section shows a one-line description (DRAFT copy in `writingSections`) and its last 3 posts, one line each (title … month year). Writing open view is bare on desktop (no WRITING row / Enter) | Fits the fixed box height |
| 2026-12-15 | user | Outer boxes widened (SOEV 5.8, Writing 5.0; Design 2.3, slab 5.4) and page side margins slimmed so the title rectangle keeps its room. SEASONS/VAN stay at the box edges; the title holds ~18px so a wider box means wider word gaps. Writing closed fine print 11px | User request |
| 2026-12-15 | user | Writing click-through: the frame grows to fill the screen showing THANKS FOR / VISITING / PLEASE / RETURN SOON centred, set as a square (each line spread to one width, height = width) in the lightest Futura (weight 300 → Book until Light is added to the kit). Copy in `writingFarewell` | Replaces the WRITING label in the door |
| 2026-12-15 | user | Farewell held ~1.6s before Substack loads (`--hold-door-message`); square smaller (≈272px desktop, 160px phone). Drawer slowed 450 → 600ms, reveal 360ms after 140ms | Time to read; smoother hover |
| 2026-12-15 | user | Hover closes as soon as the pointer leaves the open panel for anything but another panel (120ms grace), not only on leaving the whole plaque. Closing glides 420ms (opening stays 600ms) | Faster return to the home plaque |
| 2026-12-15 | user + content-writer | Copy pass approved and applied: Memory Center fine print in two blocks, Writing box fine print, section descriptions, link preview, screen-reader lines. Voice rules + vocabulary in `design/principles/voice-and-copy.md` | Task 14 done |
| 2026-12-15 | user | Memory Center fine print squared up like the title: same width as the name block (edges aligned, as on the plaque), every line justified edge to edge incl. the last, balanced line breaks so no line holds one word. Title ~2pt larger (name share 0.36 → 0.43 of the frame; 0.56 on phones) | Matches the reference |
| 2026-12-15 | reviewers | Round 1 review (task 15): 0 axe violations; iPad tap-through bug fixed during review (focusout ignores pointer-caused focus loss). Open: M1 no share card, M2 text-spacing clipping, M3 Writing SR name, M4 font-display, M5 Writing reveal choreography, M6 Design page is a launch gate | `design/designpowers/reviews/2026-12-15-homepage-review.md` |
| 2026-12-15 | user | MIKECLDI / MEMORY / CENTER made compact: lines stacked close (1.45em pitch) instead of spread to a square; the block sits in the bottom third of the frame (9% margin under it). Replaces the forced-square name | "more compact … bottom 3rd of the square … check the reference" |
| 2026-12-15 | user | Tag blue a touch lighter: #2378b8 (was #1b6ca8; white 4.7:1). Tag letters in Futura PT Condensed Bold, set 1.3× larger in about the same bar, so they read taller and narrower like HAL 9000 | "blue a touch lighter … text more elongated, stretched taller" |
| 2026-12-15 | user | DESIGN and ART meet near the middle of the bar: equal halves (was 1.3 : 1; DESIGN's width still nudges the join to ~53%) and ~0.14em between the N and the A (was ~0.9em) | "the N and A should be quite close together" |
| 2026-12-15 | user | Black (ART) half shortened: blue 1 : black 0.55 on the closed tag and on phones (black ~38% of the bar). The opened tag on wide screens stays 50/50 so each half sits over its column | "shrink the black side a bit more, it doesn't need to be 50/50" |
| 2026-12-15 | reviewers → builder | Review fixes applied (user: "fix it all"): M1 share card + favicon, M2 text spacing, M3 Writing SR name, M5 Writing reveal choreography, m1 two-line titles at wide sizes, m2 24px targets, m4 1.5px stroke, m6 column arrow cue. Kept by choice: m3 (small fine print), m7 (link-preview wording). M4 is a user action in Adobe | Review doc, "Fixes applied" |
| 2026-12-15 | user | Design & Art paths get their own pages: `/design` and `/art`, each topped by a static (sticky) bar in its tag colour reading MIKECLDI: DESIGN / MIKECLDI: ART in the tag's condensed caps, filled (not outlined), DESIGN right-aligned and ART left-aligned like their halves of the tag; MIKECLDI links back to the Memory Center. Clicking a column grows that column to full screen with its bar already at the top, so the page lands where the door ends. Page contents below the bar: later | "just a blue or black bar … that stays static at the top" |
| 2026-12-16 | user + builder | Design page = one exhibit per project, top to bottom (not a card grid): a large screenshot in a 2px **black** keyline (user: no blue frame), with a museum placard beside it, level with the screenshot's lower edge (stacked under it on phones). Placard: ink rule on top, name in wide caps, justified fine print, one plain line, one "Enter …" link. Screenshot hover doubles the keyline. Copy in `designWorks` (site.ts) | Avoids the template-portfolio card grid; museum-label calm |
| 2026-12-16 | user | Design projects: Explore (explore.seasonsofeastvan.com), Atomic Simulations, the gradebook (screenshots coming from Mike) | User list |
| 2026-12-17 | Design page exhibits became galleries: 3 screenshots each, tiny square arrows at the left and right edges (wrap around), crossfade on --dur-reveal. Placards alternate sides (right, left, right). Keyline frame only on hover. | User request |
| 2026-12-17 | user + builder | Art page concept: a table of stacks, one per work (final on top, process underneath, write-up as a placard). Selecting a stack spreads it out; selecting a piece lifts it for a closer look with its caption. Four spreads built to compare at `/lab/art-table` (dev only): Hang, Scatter, Drawer, Fan, plus Squared/Loose stacks at rest | User idea; works are a mix of commissions, collaborations and for-fun pieces, many with process images. Awaiting the user's pick |
| 2026-12-17 | user | Art table: **Drawer** spread with **squared** stacks at rest. Built into `/art` (`src/components/art/ArtTable.astro`, `src/scripts/art-table.ts`, `src/styles/art-table.css`), content in `artWorks` (site.ts). Up to 2 rows the table parts in the middle; with more rows the drawer opens under the stack's own row. Many pieces wrap to two lines. Process sheets fit inside the finished piece at rest. "Back to the table" lives on the placard. Phones open downward. Page shows its stand-by line until `artWorks` has entries | "drawer squared for sure" |
| 2026-12-17 | user + builder | Homepage Design & Art panel: placeholders in each column hinting at what's underneath. Four options built to compare on the real plaque at `/lab/design-art` (dev only): 1 Miniature (each page in small, real images), 2 Sketch (same, keylines only in the column colour, like the SOEV sketch), 3 Contact strip (row of real thumbnails + count), 4 Index (big count + titles in justified fine print). Awaiting the user's pick | User request. 1 and 3 bring picture colour onto the plaque (taste: one red thing); 2 and 4 stay within it |
| 2026-12-17 | user | Design & Art placeholders: **Sketch**, built into the real panel. Design column: one line sketch per website in `designWorks` (Explore, Atomic Simulations, Gradebook), drawn with their contents (buttons, unit cards and drawings, score cells), no placard. Art column: the first `artPreviewStacks` (4) stacks from `artWorks` as squared keyline stacks at each piece's real proportions, each top sheet a line drawing of its piece. Keylines in the column colour (blue / black). Columns held equal (`minmax(0, 1fr)`); sketches scale with their column; hidden in the phone stack | "lets do the sketch… a sketch of each website", "fill in the inside boxes for both" |
| 2026-12-17 | user + builder | Writing reveal: the first time the Writing panel opens, each section starts under a picture that is destroyed to show the section underneath. GENES = the pod ring (traced to SVG: 36 squiggles, each with an open middle), spins then comes apart. INS(oev)IDE = Shy1 (cut out of its white ground), wobbles like jelly then bursts from the centre into blobs. DiPartures = Mike's drawing (traced to SVG, shown as a bust; shoes redrawn where the stool covered them), the top of the head opens like a box and symbols come out. Four options each at `/lab/writing-reveal` (dev only): GENES 1 Centrifuge, 2 Unzip, 3 Unspool, 4 Snap; INS(oev)IDE 1 Jello chunks, 2 Splash, 3 Inflate & pop, 4 Tear; DiPartures 1 Lid, 2 Flaps, 3 Pop-up, 4 Stream. Covers never block clicks; reduced motion = a quick crossfade. Art in `src/assets/images/illustration/writing/`, originals in `design/art-source/Writing covers/`. Awaiting the user's picks | User request. Runs ~1.3–2s per section, staggered left to right: longer and louder than the quiet-drawer taste profile; it plays once per visit |
| 2026-12-17 | user | Writing reveal picks: GENES **1 Centrifuge**, INS(oev)IDE **1 Jello chunks** (Shy1 a bit smaller), DiPartures **1 Lid**, now standing in a 1.5px ink frame the size of Shy1, centred (bust cut at the frame's bottom edge). Section contents stay hidden until every cover has cleared, then fade in left to right. Whole sequence slowed: trying 2× (speed picker 1× / 1.5× / 2× / 4× in the lab) | "Genes I like 1 … Inside I like 1 … Dipartures I like 1 … put him in a frame in the middle … wait till they all disappear to fade in the stuff" |
| 2026-12-17 | user + builder | Writing reveal built into the homepage: pace 1.5 (`--pace-writing-reveal`), once per visit (sessionStorage; plays once per page load if storage is blocked). Keyboard focus inside the panel ends the show at once so a focused link is never invisible; covers not ready before the first open are skipped; back from Substack (bfcache) clears them. Line drawings fetched after load (kept out of the page HTML); unpicked options moved to the lab so the homepage bundle carries only the picks (13KB) | "1.5 is good. Once per visit" |
| 2026-12-17 | user | Art column of the Design & Art panel: no drawings. Just the squared stacks at each piece's proportions, alternately filled solid black and left as outlines | "I just want the squares and rectangles, nothing drawn in those" |
| 2026-12-17 | user | Art column stacks: every top sheet is an outline frame holding one smaller solid black shape, in turn a block, a circle, a band and a triangle (replaces the half-filled / half-outlined sheets) | "make smaller black … shapes in those frames". The circle is the one rounded thing on the plaque (radius 0 elsewhere): a shape in a picture, not a UI corner |
| 2026-12-17 | user + builder | Plaque on a wall taste test at `/lab/plaque-wall` (dev only): the real plaque as a plate on a wall, red slab kept within the plate (no full-height bar). Presets: Today (flat), Film set (brushed aluminium on steel panels, socket screws, red slab proud), Gallery (white acrylic on plaster, standoffs), Spotlit (aluminium on charcoal under a spot), Quiet (matte white on pale paint, no hardware). A mix panel changes wall, plate, mount, light and slab one at a time. Picked below | User request. Revisits the 2026-12-15 triage (metal texture and hardware dropped) and the taste profile's "no shadows" |
| 2026-12-17 | user | Plaque on a wall, built into the homepage: **pale paint** wall, **white acrylic** plate (6mm edge showing right and bottom), **hidden** mount, **soft room** light, red slab **printed flush**. The plate fills the screen with a thin wall margin (`--wall-margin`); the red slab now stops at the plate (no full-height bar). Boxes are see-through to the plate. Phones: the stack sits centred on a full-screen plate. Values in `tokens.css` (wall, plate, light) | "these are the settings I like … make it fill up as much of the screen as possible". Other presets stay in the lab for later |
| 2026-12-17 | user + builder | Plate size from the lab sliders: **92% of the screen wide, 52% tall** (`--plate-w`, `--plate-h`; never under 28rem tall), replacing fill-the-screen. Phones: the stack plate is content height again. Contents refitted for the shorter boxes: SOEV photos sit together in the middle with a fixed gap (was spread edge to edge); Design & Art sketches fit the height left between the description and the arrow (were overlapping); Writing descriptions keep to two lines in short compartments so three posts fit; box padding slims on a short plate | "width 92 height 52 … the images are too far from one another, and the art and design things are overlapping" |
| 2026-12-17 | user | Memory Center fine print smaller on wide screens: size = name-block width / 17.5 (was / 14.4), tracking 0.13em so the justified lines fill with letters rather than word gaps; margin and block gap scale with it. Same width as the name block, edges still aligned. Phones unchanged | "the text under memory center now needs to be smaller" (it ran nearly to the plate's bottom on the 52% plate) |
| 2026-12-17 | user | DESIGN \| ART tag reaches a little closer to its box's edges: the Design & Art box has half the side margin of the others (wide screens); the open columns move out with the tag so they stay under it. Phones unchanged | "the blue and black bars need to extend ever so slightly further to the edges" |
| 2026-12-21 | user + builder | Contact: hovering the red slab drops a small acrylic plate reading CONTACT under the plaque (red keyline box, same plate material, drawer glide). Focus shows it too; wide touch screens tap the slab; phones show it under the stack always. Click grows it into `/contact`: red bar MIKECLDI: CONTACT (centred, the slab's colour), a Commissions placard (fine print, plain note, address + copy button) beside a Send a message form (name, email, message) posting to Formspree. Copy DRAFT in `contact` (site.ts) | "when the red area is hovered over, a contact button box should appear underneath the plaque"; form + email link; commissions note |
| 2026-12-25 | user + unslop audit | Small fixes: contact placard text no longer says "form below"; Writing post titles drop their own series name and number (full title kept on hover); SOEV rectangle labels 13cqi → 12cqi; Art page on phones always two stacks to a row, long names wrap; Design page arrows sit under the screenshot instead of over it | Audit found no AI-look problems; plaque concept, tracked capitals and wall light kept |

## Open Questions
- [x] SOEV preview: sketch by default, live behind a setting
- [x] Panel order: SOEV · Writing · ■ · Design
- [ ] Which SOEV colour goes with which season tile (tune in the sketch, user)
- [x] Reduced motion: honour gently (crossfades)
- [x] Adobe Fonts kit `upb2kxo` wired in (Book 400, Bold, Heavy, Condensed)
- [x] Futura PT Light, Medium and Demi added to the Adobe kit (2026-12-15): fine print now in true Demi, farewell in Light
- [x] Fine print copy for the Memory Center and the Writing box (copy pass, 2026-12-15)
- [ ] Gradebook link points at the Teachers Pay Teachers store; swap for the product page if preferred (user). Screenshot done from the Sample Class only. Substack done
- [ ] Explore's name on its placard ("Explore East Van" is a guess; its site title is "Explore: SOEV") and the DRAFT placard copy in `designWorks`
- [x] Art table spread: Drawer, squared stacks (user, 2026-12-17)
- [ ] Art works: images in `src/assets/images/illustration/`, plus title, kind, year, collaborator, write-up, captions and alt text per piece in `artWorks` (user; write-ups then get a content-writer pass)
- [x] Writing reveal: pace 1.5, once per visit (user, 2026-12-17)
- [ ] SOEV collaborations layer (commissions + coverage): where it lives on the site. Links filed in `soevCollaborations` (site.ts), not shown yet (user, 2026-12-17)
- [ ] Contact: form now sends through FormSubmit (Atomic Simulations' inbox alias, 2026-12-21); a public email address is still optional in `contact` (site.ts). Copy is DRAFT (user)
- [ ] Domain name (user). Also sets `site` in astro.config.mjs so share-card URLs stop reading example.com
- [x] Adobe Fonts font display set to swap (user, review M4)

## Artefact Index

| Artefact | Path | Status |
|----------|------|--------|
| Brief | `design/designpowers/briefs/2026-12-15-memory-center.md` | Approved |
| Reference | `design/references/01-hal-9000-logic-memory-center-plaque.png` | On file |
| Strategy | `design/designpowers/strategy/2026-12-15-memory-center-strategy.md` | Approved |
| Taste | `design/designpowers/taste/2026-12-15-memory-center-taste.md` | Approved |
| Plan | `design/designpowers/plans/2026-12-15-memory-center-plan.md` | Approved. Round 1 (homepage: tasks 1–10, 14 copy, 15 review + fixes) complete; Design section (11–13) is round 2 |

## Design Debt Register

| ID | Date | Source | Severity | What | Who is affected | Suggested fix | Status | Notes |
|----|------|--------|----------|------|----------------|---------------|--------|-------|
| DD-1 | 2026-12-15 | user override | Minor | Closed side boxes show only titles; "SOEV" is cryptic until opened | Visitors who don't know SOEV; people who never hover or tap | Screen-reader name is "SOEV: Seasons of East Van" plus description; the visible destination appears on open. Revisit if testers miss it | Accepted by user | Principle 3 |
| DD-2 | 2026-12-15 | review m3 | Minor | Fine print is 9–11px capitals | Low-vision readers | Meaning also lives in plain text and screen-reader lines; zoom reflows cleanly. Revisit if feedback | Accepted by user | Taste |
| DD-3 | 2026-12-15 | review m7 | Minor | Link-preview text lists "seasons, art, and writing", not design | People receiving a shared link | Add "design" if wanted | Accepted by user | User's wording |

## Handoff Chain

### 2026-12-15 design-discovery → design-strategist
"Brief's locked. The concept is strong and specific: the homepage *is* the HAL plaque, a red Memory Center with three
keyline panels that open on hover, focus or tap. Two things need your call before taste: how SOEV previews (it allows a live
frame, but that loads a whole outside site on hover) and the panel order. Watch the voice: deadpan plaque-speak is the
charm, but the user has said where each panel goes must be obvious to someone who's never seen *2001*."

### 2026-12-15 design-strategist → design-taste
"Four principles locked; the one to guard is #3, *plain meaning under the plaque-speak*. Structure's settled: SOEV · Writing ·
■ · Design, with hover/focus/tap to open and click to grow-through-the-door, all same tab. For taste I need the type (a
Futura-like geometric with wide tracking for titles, but something readable for fine print), the exact red and how loud it
gets next to SOEV's pastels, keyline weight, the surface colour now that the metal is gone, and the feel of the motion:
does the expand *slide* like a drawer or *snap* like a mechanism?"

### 2026-12-15 design-taste → design-lead (via plan)
"Calibrated. Museum-label calm on pure white, one signal red #c4161c doing all the work, 2px keylines, square corners, no
shadows. Futura PT from the user's Adobe kit: wide-tracked bold caps for names, tiny caps fine print, one sentence-case line
per panel saying plainly where it goes. Motion is a drawer glide, never a bounce. The trap to avoid: letting SOEV's pastels
leak out of their preview. They're SOEV's colours, not ours."

### 2026-12-15 design-builder → screenshot checkpoint (user)
"Homepage plaque is built: closed row, drawer open on hover/focus/tap, SOEV sketch, Writing fallback, Design paths,
click-grow door, phone stack. Verified in Chrome: keyboard order and Esc, cmd-click opens a new tab with no door, Back resets
to a closed plaque, no horizontal scroll at 320px. Fixed along the way: phone taps closing the panel they had just opened
(focus vs click), duration tokens minified to `.5s`, WRITING clipping when shrunk. The fine print is placeholder until the
content-writer pass."
- 2026-12-15 · content-writer → accessibility-reviewer, design-critic, heuristic-evaluator: copy final and applied; review the finished homepage (task 15).
- 2026-12-15 · accessibility-reviewer + design-critic + heuristic-evaluator → user: consolidated review delivered; awaiting fix decision.
- 2026-12-15 · builder → user: review fixes applied and re-verified; round 1 complete. Next: first commit (on request), then round 2 (Design & Art pages).
