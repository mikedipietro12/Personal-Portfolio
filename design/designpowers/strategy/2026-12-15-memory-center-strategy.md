# Design Strategy: MIKECLDI Memory Center

_2026-12-15 · design-strategist · approved by user in conversation_

## Design Principles

### 1. One front door
**The principle:** the homepage is the only link Mike shares, and every interest is one hover or tap from it.
**In practice:** the plaque loads closed. Each panel shows enough on the surface (title and plain destination) that someone who
came for it spots it immediately.
**We will NOT:** make a landing page per audience, use pre-opened panel links (`/#soev`), or put a splash or intro before the plaque.

### 2. The plaque is the menu
**The principle:** the panels are the navigation.
**In practice:** no navbar or hamburger menu on the homepage. Inner pages (Design and its two paths) carry one clear way back to
the Memory Center.
**We will NOT:** put a header nav on top of the plaque or duplicate the panels in a menu.

### 3. Plain meaning under the plaque-speak (inclusive)
**The principle:** the deadpan fine print is decoration. Where each panel goes is always said plainly.
**In practice:** every panel has a visible plain destination ("Enter → seasonsofeastvan.com") and an accessible name stating
it. Wide-spaced caps stay on short titles; descriptions and fine print stay short. Nothing depends on knowing *2001*.
**We will NOT:** ship a panel whose purpose only makes sense if you get the joke, or set long text in spaced caps.

### 4. Open on intent, settle instantly
**The principle:** hover, keyboard focus and tap open a panel the same way. Motion never blocks a click.
**In practice:** opening is interruptible. The link inside a panel works before its animation finishes. The click-grow is short
(~0.5s) and navigation still happens if the animation fails.
**We will NOT:** put content behind hover only, make people wait out a hover-intent delay, autoplay anything, or animate in a
way that traps or hijacks.

## Competitive Position
Not a product in a market, so no competitor scan. What sets it apart: a single physical-feeling object (the plaque) instead of
the usual hero, project grid and about page. The preview-then-grow gesture makes leaving for an outside site feel like
going *through* the plaque rather than off it.

## Experience Map

| Moment | What happens | Feeling | Inclusive considerations |
|---|---|---|---|
| **Entry** | Opens Mike's shared link, usually on a phone from a text or DM | Curious, a bit rushed | Fast first paint; no layout shift; works at 200% zoom |
| **First 5 seconds** | The red MIKECLDI / MEMORY / CENTER slab and three keyline panels: SOEV · Writing · ■ · Design. Phones get a stack with the Memory Center on top | "Oh, that's a nice object" plus "there's the thing I came for" | Panel titles readable at a glance; white on red at AA or better; plain destination visible |
| **Open** | Hover, focus or tap opens a panel; the others shrink; the preview appears | Discovery | Focus works the same as hover; the open panel is announced (`aria-expanded`); preview content stays put and can be dismissed (WCAG 1.4.13) |
| **Browse sideways** | Opens a panel they *didn't* come for | "What else has he done?" | Moving between panels is one step; no state is lost |
| **Exit: click** | The panel grows to fill the screen (~0.5s), then that destination loads in the same tab. Design morphs into the Design page | Going *through* the door | Real `<a href>` underneath; cmd/ctrl/middle-click opens a new tab with no animation; JS off still navigates; focus moves to the new page |
| **Return** | Back button returns to the plaque | Home base | Plaque resets to closed (bfcache `pageshow` handled) |

**Biggest friction:** outside sites end the visit. The grow-through transition and a quick Back to a clean plaque soften
that, so no new tabs are used.

## Panel Decisions

| Panel | Position | Preview | Click |
|---|---|---|---|
| **SOEV** | far left (the wide box) | **A sketch of the SOEV homepage:** four rectangles in SOEV colours (one per season) with its corner nav items. A **live** frame of the real site is available behind one setting (`soevPreview: 'sketch' \| 'live'`) to try out | Grows, then loads seasonsofeastvan.com (preconnect on open) |
| **Writing** | beside the centre (narrow box) | Latest Substack posts from RSS | Grows, then loads the Substack |
| **■ Memory Center** | centre | MIKECLDI / MEMORY / CENTER plus deadpan fine print (copy TBD) | Not a link |
| **Design** | right | Its two paths: Programs & Web Design, and Illustration | Grows and **morphs** into `/design` (Astro view transition, same origin) |

**SOEV colours (user, 2026-12-15):** blue `#8edcee`, red `#fd696c`, green `#b2fdb5`, yellow `#ffeea1`. Which colour goes
with which season tile is kept as a setting so it can be tuned in the sketch.

## Success Metrics

| Metric | What it measures | Target | How to measure |
|---|---|---|---|
| One-step reach | Any interest reachable from the homepage | 1 hover, focus or tap, then 1 click | Walkthrough on desktop, phone and keyboard |
| Sideways curiosity | Visitors open a panel they didn't come for | Most visitors | Ask friends, or optional privacy-friendly analytics later |
| Single shared link | Mike shares only the homepage | Always | Self-report |
| Accessibility | Works for keyboard, screen reader and zoom | Lighthouse a11y 100; axe 0 violations; VoiceOver walkthrough passes | Automated plus a manual VoiceOver pass |
| Speed | First impression on a phone | LCP < 2s on 4G; preview opens < 100ms after intent | Lighthouse mobile |

## Constraints and Trade-offs
- **Same tab over new tab.** We favour the grow-through door and a clean Back. The cost: an outside site replaces the plaque.
  That's accepted because Back is instant.
- **Sketch over live for SOEV.** Instant, light and on-brand, but it doesn't show current content. Live stays available to try.
- **Spaced caps limited to titles.** We keep the plaque look without making long text hard to read.
- **Reduced motion: open, decided in taste and motion.** Whatever is chosen, motion stays short, never blocks and never loops.
  (DiSimulations' "no reduced-motion" rule is deliberately *not* carried over.)
