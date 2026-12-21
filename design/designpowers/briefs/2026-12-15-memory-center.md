# Design Brief: MIKECLDI Memory Center (personal portfolio)

_Status: approved by user · 2026-12-15_

## Problem Statement
Mike works across several unrelated fields: a seasonal East Van creative project (SOEV), writing (Substack), and design
(teaching programs, web tools and illustration). Each lives in a different place. When he shares one of them, the person
sees only that one thing. He needs **one front door** he can hand out for any of them. Visitors find the thing they came for
in a single hover or tap, and the layout makes them curious about the rest ("hmm, what else has he done?").

## Users
- **Primary: Mike himself, as the sharer.** He sends one link (always the homepage) for whichever interest is relevant.
  Success for him means not needing a different link per audience.
- **Visitors from a shared link.** A mix: friends, colleagues and teachers, people interested in his illustration or
  design, Substack readers, East Van locals. They arrive with one interest in mind, often on a **phone** (opened from a
  text or DM), and give the page a few seconds.
- **Ability spectrum:**
  - Keyboard-only and screen-reader users: every panel must be reachable and openable by focus, not hover alone, and must
    announce what it is and where it leads.
  - Touch users have no hover: tap opens, a clear **Enter** goes in.
  - Low vision and bright sunlight: red and white contrast must hold, and the tiny "fine print" must stay legible.
  - Readers with dyslexia or who are reading in a second language: wide-spaced all-caps is harder to read, so caps are kept to short
    titles and labels. The plain meaning of each panel is never only in plaque-speak.
  - Visitors under time pressure, or who don't know the film reference: the joke is a bonus. Where each panel goes must be
    obvious without getting it.

## Design Direction
**The homepage is the plaque.** It is a single horizontal panel of rectangles, built from what the HAL 9000 *Logic Memory Center*
plaque does, not copied from it.

- **Centre: the Memory Center.** A solid red slab reading **MIKECLDI / MEMORY / CENTER** in wide-spaced geometric capitals,
  with deadpan fine print underneath saying this is a portfolio of many interests (copy to be written).
- **Side panels** are boxed with thin red keylines: **SOEV**, **Writing**, **Design**. Each has a title and a short
  plaque-style description.
- **Expand on intent.** Hover (desktop), focus (keyboard) or tap (touch) slides a panel open, the others shrink, and a
  preview appears:
  - **SOEV:** a preview of seasonsofeastvan.com (live frame is possible; SOEV allows framing), then a link out.
  - **Writing:** the latest Substack posts pulled from RSS (Substack blocks framing), then a link to the Substack.
  - **Design:** a preview of its two paths, then **Enter** goes to the Design page.
- **Design page** has two paths:
  - **Programs & Web Design:** screenshots and descriptions, with links to (A) buy the gradebook and (B) atomicsimulations.ca.
  - **Illustration:** a gallery of JPEGs hosted on the site.
- **Phones:** the plaque stacks vertically with the red Memory Center on top. Tapping a panel opens it in place (the others
  shrink) and shows the preview and an **Enter** button.
- **One front door:** shared links always go to the homepage with the plaque closed. No pre-opened panel links.

## Constraints
- Astro static site with GitHub Pages hosting. The scaffold already exists.
- Standalone identity: nothing visual is borrowed from DiSimulations.
- Motion is central (slide and expand on hover). It must be interruptible and never block a click or tap.
- All outside links live in `src/config/site.ts`. The gradebook purchase URL and Substack URL are still to come.
- Gradebook screenshots must use made-up student data only.
- WCAG 2.2 AA: contrast, focus visibility, target size of at least 24px, and hover content that stays put and can be dismissed (1.4.13).

## Existing Design System
None. Placeholder tokens live in `src/styles/tokens.css` and will be replaced by this project's taste work.

## Taste Direction (Early Signal)
- **Reference:** `design/references/01-hal-9000-logic-memory-center-plaque.png`
- **Take:** the single solid red slab, thin red keylines boxing each zone, and wide-spaced geometric capitals
  (Futura-like) with small, dense fine print. The overall feel is ordered and signage-like.
- **Leave:** the brushed-metal texture, the screws and the blue/black HAL tag. The surface is flat and clean.
- **Voice:** deadpan signage, used playfully (mock-official fine print).
- **Personal rule:** no small caps or mono "eyebrow" label stacked above a heading.

## Success Criteria
1. A visitor sent for one interest finds it in **one hover or tap** from the homepage, on phone and desktop.
2. Visitors open at least one panel they *didn't* come for.
3. Mike uses the homepage as his only shared link.
4. Every panel works by mouse, keyboard, touch and screen reader. Lighthouse accessibility score of 100 and no AA failures.
5. Adding an illustration means dropping in a JPEG. Changing a link is one line in `site.ts`.

## Out of Scope (for now)
- Selling anything on this site (the gradebook purchase happens elsewhere).
- Deep links to pre-opened panels.
- A blog or CMS: writing stays on Substack.
- Hosting the teaching materials themselves; they live on atomicsimulations.ca and are only showcased here.

## Open Questions (for strategy and taste)
- SOEV preview: a live embedded frame (real but heavy, and it loads someone else's whole page) or a curated still or short loop?
- Panel order around the centre: which panel sits left and which sits right?
- Fine print copy for every panel (content-writer).
- Domain name: is mikecldi.com available or chosen?
