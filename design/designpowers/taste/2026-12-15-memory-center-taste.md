# Taste Profile: MIKECLDI Memory Center

_2026-12-15 · design-taste · calibrated with the user_

## Existing Design System
None, so taste is built from scratch. The placeholder tokens in `src/styles/tokens.css` will be replaced by the values below.

## Emotional Target
**Museum-label calm.** The plaque should feel curated and ordered, like reading a placard in a design museum: lots of white,
precise type, one deliberate red. The deadpan plaque-speak adds a quiet wink, but the *surface* stays calm. Nothing
shouts, blinks or competes.

## Aesthetic Principles

1. **One red thing.** Signal red is reserved for the Memory Center slab and the keylines. No other accent colour anywhere
   outside the SOEV preview's own season colours.
   _Test: squint at the homepage and you see exactly one red mass._

2. **Placard spacing.** Generous white. Text sits inside each keyline box like a museum label: small, precise, held to one
   consistent inner margin.
   _Test: every text block aligns to its panel's inner margin, and no panel feels crowded at rest._

3. **Big and tiny, nothing in between.** On the plaque, type comes in two voices: wide-tracked bold capitals for names, and
   small fine print. The plain destination line is the only exception.
   _Test: no more than 3 type sizes on the homepage._

4. **Ruled, not rounded.** Square corners, thin red keylines, no shadows, no gradients. Structure comes from lines and space.
   _Test: radius 0 and box-shadow none everywhere on the plaque._

5. **Quiet motion.** Things move only when asked, in a smooth drawer glide. The "shape change" is the panels re-dividing
   their width, not decorative morphing.
   _Test: with no input, nothing on the page moves._

## Quality Level
**Production.** Solid, accessible and good-looking, then refined in later passes as ideas evolve. The homepage still gets
careful keyline and spacing tuning because it *is* the site.

## References

| Reference | What to borrow | What to avoid |
|---|---|---|
| HAL 9000 *Logic Memory Center* plaque (`design/references/01-…png`) | One solid red slab; thin red keylines boxing each zone; wide-spaced geometric caps against dense fine print; the asymmetric wide · narrow · slab · box rhythm; **the two-part blue/black tag, reused as DESIGN \| ART (user, 2026-12-15)** | Brushed metal, screws, film branding ("HAL 9000" itself), a literal replica |
| SOEV homepage (`design/references/02-soev-homepage.png`) | Layout of the SOEV sketch: 4 portrait tiles in a row with captions, corner nav, blue-to-coral gradient | Real photos inside the sketch (colour blocks only) |
| seasonsofeastvan.com (inside the SOEV preview only) | Its four colours: blue `#8edcee`, red `#fd696c`, green `#b2fdb5`, yellow `#ffeea1`. Four season rectangles and corner nav | Letting those colours leak into the rest of the plaque |

## Anti-References

| Anti-reference | What makes it wrong for us |
|---|---|
| Template portfolio | Hero photo, then "My Work" grid, then About blurb. Generic, says nothing about the person |
| Techy terminal | Green-on-black, monospace, glitches. Overplays the HAL joke and kills the calm |
| Busy and maximal | Many colours, stickers, rotating text, cursor trails. Noise over calm |
| Corporate clean | Rounded cards, soft shadows, gradient buttons. Polished-SaaS anonymity |

## Craft Standards
- **Surface:** pure white `#ffffff`.
- **Ink:** `#161616` (18.1:1 on white).
- **Red:** signal red `#c4161c`. White on red is 6.0:1 (AA for all text sizes). Red on white is 6.0:1, so the keylines also pass non-text contrast.
- **Keylines:** 2px solid `#c4161c`. Panels sit in a row with a consistent gutter. The Memory Center is a solid slab with a
  1–2px *white* inner keyline, as on the plaque.
- **Shadows:** none. **Gradients:** none. **Radius:** 0.
- **Typography:**
  - Futura PT (Adobe Fonts kit, `futura-pt`). Fallback stack: `futura-pt, Futura, "Jost", "Century Gothic", system-ui, sans-serif`.
  - **Reference ID (close-up of the plaque, 2026-12-15):** Futura throughout. Splayed M with its vertex on the baseline,
    circular O, C and G, spurless G. Weight reads as **Bold**. "LOGIC MEMORY CENTER" is tracked about a full letter width
    (~0.5em). "MAXIMUM RESTRICTED ENTRY" is Bold (possibly Heavy) at ~0.12em with very wide word gaps. The fine print is small
    Bold, **force-justified**, which creates the stretched word gaps ("MULTI   APERTURE   CORE").
  - **Kit weights:** Futura PT Book, Demi, Bold.
  - **Titles:** Futura PT Bold, uppercase, tracking ~0.4–0.5em (L O G I C), large.
  - **Fine print:** Futura PT Demi (it reads like the film's blurred Bold at screen sizes), uppercase, tracking ~0.06em,
    small (≥12px, aiming for 13px), line-height ~1.35, short lines, **justified** (`text-align: justify; text-align-last:
    justify`) like the plaque. Only on short deadpan fine print. Never on the plain line (justified gaps hurt dyslexic readers).
  - **Plain destination and description lines:** Futura PT Book, sentence case, ≥15px. Readable before anything else.
  - **No eyebrow labels:** no small caps or mono label stacked above a heading. Fine print goes *below* or *beside*, never as a kicker.
- **Whitespace:** generous. The plaque floats in white with wide margins. Inside panels there is one inner margin token.
- **Colour usage:** 1 accent (red), plus the tag blue `#1b6ca8` and black, used *only* in the DESIGN | ART tag (user, 2026-12-15). SOEV season colours appear only inside the SOEV preview, and in the SOEV grow-through.
- **Animation:**
  - Drawer slide: panels change width over ~450ms with a soft ease-out (`cubic-bezier(0.22, 1, 0.36, 1)`).
  - Preview content fades in after the panel starts opening (stagger ~100ms).
  - Click-grow: ~500ms, same easing.
  - No bounce or overshoot.
- **Reduced motion (honour gently):** under `prefers-reduced-motion: reduce`, opening and the click-grow become quick
  crossfades (~150ms). Same layout, same behaviour, no sweeping movement.

## Personality
A museum curator with a dry sense of humour. A crisp white shirt, one red detail. Speaks in short, exact sentences and
delivers jokes without smiling. Never raises their voice, never over-explains, always tells you where the exit is.
