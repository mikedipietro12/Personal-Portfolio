# Design Review: MIKECLDI Memory Center homepage (round 1)

**Reviewed:** the production build (`astro preview`) in Chrome at 1440×900, 1280×720, 1920×1080, iPad 1024×768 (touch) and phone 375×812 (touch). Checked the closed plaque, each panel open, the click-throughs and `/design`.
**Brief:** one front door that a visitor can open sideways. Any interest is reachable in one hover, focus or tap, then one click. Museum-label calm, built from the HAL plaque.
**Reviewers:** accessibility-reviewer (WCAG 2.2 AA and cognitive accessibility), design-critic (intent and taste), heuristic-evaluator (Nielsen's 10, plus a walkthrough of "arrive via a shared link → open something sideways → go through").
**Coverage:**
- **Verified by automation:** axe-core across 10 states; keyboard order and focus visibility; reflow at 320px and at 200% zoom; the WCAG 1.4.12 text-spacing override; touch flows on phone and iPad; reduced motion; page weight.
- **Inferred:** VoiceOver read-out (checked against the accessibility tree, not spoken); real 4G speed.

## Summary
The plaque does what the brief asks: one link, every interest one gesture away, and a strong, faithful take on the reference. There are no axe violations in any state. Keyboard and touch work, and it reflows cleanly.

The review found one real bug, which is already fixed: on an iPad, tapping SOEV's rectangles or the Writing descriptions closed the panel instead of going through. What's left is mostly about **sharing** (there's no link-preview card), **robustness** (text-spacing overrides clip two boxes, and fonts can be invisible on slow connections) and **one choreography gap** (Writing's reveal).

## Fixed during review
- **iPad: a second tap couldn't go through SOEV or Writing.** A keyboard safety rule treated the focus change caused by a tap as "focus left the plaque" and closed the panel. Taps inside a panel now leave it open. Re-tested on iPad, phone and keyboard. *(heuristic-evaluator, accessibility-reviewer)*

## Findings (prioritised, reconciled)

### Critical: blocks access or breaks the key task
None remaining.

### Major: significantly degrades the experience
- **M1. A shared link shows no preview card.** *(heuristic, critic)* There's no `og:title`, `og:description`, `og:image` or Twitter card. Principle 1 depends on sharing this one link, but in Messages, Instagram, Slack or email it arrives as a bare URL. → Add Open Graph and Twitter meta tags and a 1200×630 image of the plaque. · Affects everyone receiving the link.
- **M2. Text-spacing overrides clip two boxes (WCAG 1.4.12, AA).** *(accessibility)* With the standard override (line-height 1.5, letter-spacing 0.12em, word-spacing 0.16em), the DESIGN | ART tag runs past its box and the Writing fine print runs past the bottom of its box. Both boxes clip what overflows. → Let the tag shrink to fit its box and stop the boxes clipping text. · Affects readers with dyslexia or low vision who use spacing tools.
- **M3. Writing's screen-reader name is its whole fine print.** *(accessibility)* The region, heading and link are all called "Writing: Written matter. Subjects vary. New entries arrive on Substack. Read at your own pace." Navigating by heading reads out a paragraph. → Name it "Writing" and keep the fine print as the description. · Affects screen-reader users and people with cognitive disabilities.
- **M4. Text can be invisible for up to 3 seconds on slow connections.** *(accessibility, heuristic)* The Adobe kit uses `font-display: auto`, and the plaque is almost all text, so a phone on slow 4G can show a blank red bar and empty boxes. → In Adobe Fonts, open the web project's settings and set Font display to **swap**. No code change is needed. · Affects mobile visitors on poor connections.
- **M5. Writing's reveal is the only one without choreography.** *(critic; matches the user's note that "the Writing transition is still too quick")* SOEV's rectangles rise one by one and the Design & Art columns grow down, but Writing just fades in after 360ms, so it feels abrupt next to the other two. → Give the compartments their own entrance: the red dividers draw downward, then each section's name, description and posts fade up in turn, over the same drawer timing. · Affects everyone, as a matter of consistency and feel.
- **M6 (launch gate, not a homepage bug). Design & Art leads to a "Coming soon" page.** *(heuristic)* It's fine for the review, but a dead end if the site launches before round 2. → Build round 2 before sharing the site publicly.

### Minor: improvement opportunities
- **m1.** Long Writing titles are cut short with "…" on desktop. The full title is only in a hover tooltip, which touch and keyboard users can't see; screen readers do get the full title. → Accept, or allow two lines at wide sizes. *(heuristic)*
- **m2.** Writing post links are 22px tall. They pass WCAG 2.5.8 through the spacing exception. → Add 1px of padding each side to reach 24px. *(accessibility)*
- **m3.** The fine print is 11px capitals. It's supplementary, since the meaning also lives in plain text and the screen-reader lines, but it's hard to read for low vision. → Accept as taste. Zoom reflows cleanly. *(accessibility, critic: taste decision)*
- **m4.** The outlined DESIGN | ART letters are 1px hollow strokes. The stroke contrast passes (5.6:1), but thin outlines are harder to read. → Accept, or use a 1.5px stroke. *(accessibility, critic: taste decision)*
- **m5.** The favicon is still the scaffold's black circle. → Use a tiny red slab with a white keyline. *(critic)*
- **m6.** The open Design & Art columns are tall bars holding one line each. → Fine for now; round 2 can show what's inside, e.g. "3 programs · 24 illustrations". *(critic)*
- **m7.** The link-preview text leaves out "design" (the user's wording). → The user's call. *(content)*

## Fixes applied (2026-12-15, user: "fix it all")
| ID | Outcome |
|----|---------|
| M1 | Fixed. Open Graph and Twitter tags, 1200×630 `public/og-image.png` of the closed plaque, theme colour, canonical. URLs read example.com until `site` is set in `astro.config.mjs` |
| M2 | Fixed. Under the spacing override, the tag and fine print no longer clip; Writing sections scroll, and the last post stays reachable (checked at 1280 and 1440) |
| M3 | Fixed. Region, heading and link are named "Writing"; the fine print is the description |
| M4 | **User action.** Adobe Fonts → Web Projects → edit project → Font display: swap |
| M5 | Fixed. Red dividers draw down, then each section's name, description and posts rise in turn, on the drawer timing |
| M6 | Open launch gate: round 2 |
| m1 | Fixed. Titles wrap to two lines where the panel is tall enough (1440+); one line with tooltip on smaller laptops |
| m2 | Fixed. Post links 24px tall |
| m3 | Kept (user's taste: smaller fine print). Logged as DD-2 |
| m4 | Fixed. 1.5px stroke |
| m5 | Fixed. Red-slab favicon with a white keyline |
| m6 | Fixed for now: each column gets an arrow cue; round 2 adds counts |
| m7 | Kept (user's wording). Logged as DD-3 |

Re-check after fixes: 0 axe violations in 10 states; keyboard, iPad tap-through, hover-close and phone stack all pass.

## What works well
- **Accessibility basics:** 0 axe violations across 10 states on desktop and phone. Keyboard order is logical, every stop has a visible focus ring, Esc closes, and hover, focus and tap behave the same. Reduced motion is honoured, and the farewell still gets its reading time.
- **Robust layout:** no horizontal scroll and nothing clipped at 320px or at 200% zoom. The stack and the row share one source.
- **Craft:** a faithful but original take on the reference. The slab runs through the page, keylines frame the panels, the fine print lines up with the title like the plaque's, and there's one red. The SOEV slide-into-place and the Design & Art "bar chart" are memorable, on-concept moments.
- **Content:** the two voices work. The deadpan plaque-speak is on screen, and the plain meaning sits in the screen-reader lines.
- **Speed:** about 208KB in total, mostly fonts. LCP is about 0.4s locally.

## Recommendation
Fix **M1–M5** now; they're small and contained. Then make the first commit. **M6** gates public launch, so round 2 (the Design & Art pages) comes before sharing the link. Log the Minor items as design debt unless the user wants them now.
