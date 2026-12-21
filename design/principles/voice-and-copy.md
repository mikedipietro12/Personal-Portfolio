# Voice and copy: MIKECLDI Memory Center

_Copy pass by content-writer · 2026-12-15 · status: **approved by user, applied**. Strings live in `src/config/site.ts`._

## Voice

- **Two registers, never mixed in one string.**
  - **Plaque-speak:** fine print and labels. Deadpan, official, a little dry, like the signage on the HAL plaque.
  - **Plain:** descriptions, screen-reader lines, link previews. First person is fine, and they say exactly what is there and where it goes.
- **Principle 3:** the plain meaning is always present, either on screen or in the screen-reader line. The joke is a layer on top, never the only layer.
- **Reading level:** plain strings Grade 6–8. Plaque-speak may be wordier, as long as the plain line beside it carries the meaning.
- **Justified fine print:** short words, no long hyphenated compounds. Long words like CROSS-REFERENCE leave big gaps in justified lines.
- **Capitals:** fine print is set in capitals by CSS. Anything whose casing matters (INS(oev)IDE, DiPartures) stays out of fine print and appears in normal text instead.

## Vocabulary

| Use | Not | Why |
|---|---|---|
| Enter | Go to, Visit, Open | Going through a panel is "entering" a compartment, and the click-through grows the panel like a door |
| Memory Center | home, homepage | It's the name on the slab; the back link already says "← Memory Center" |
| compartment | section, tab | Plaque-speak only; plain text says "section" |
| Seasons of East Van / SOEV | SoEV | SOEV only where space is tight (the shrunk label) |
| Design & Art | Design and Art | Matches the tag. Screen readers say "and" anyway |

## Copy deck (final)

| Where | String |
|---|---|
| Memory Center fine print, block 1 | Access to Memory Center now open to all visitors at all hours. |
| Memory Center fine print, block 2 | Multi-interest storage: seasons, design, art and writing. Handle with curiosity. |
| Writing box fine print | Written matter. Subjects vary. New entries arrive on Substack. Read at your own pace. |
| GENES | Audio and visual podcast covering some of the most unique people in Vancouver's art and fashion scene. |
| INS(oev)IDE | The stories behind Seasons of East Van: the photos, the books, the neighbourhood. |
| DiPartures | Personal essays on relationships, teaching, fatherhood, art and running. |
| Design column | Websites & teaching tools |
| Art column | Illustrations & commissions |
| Farewell | Thanks for / Visiting / Please / Return soon |
| Link preview (meta description) | Multi-interest storage of: seasons, art, and writing. Handle with curiosity. |
| SR: Memory Center | One person's interests in one place: Seasons of East Van, design, art and writing. |
| SR: SOEV | A seasonal photo project and shop from East Vancouver. Opens seasonsofeastvan.com. |
| SR: Design & Art | Websites and teaching tools I've built, plus illustrations and commissions. |
| SR: Writing | Three series on Substack: GENES, INS(oev)IDE and DiPartures. Opens Substack. |
| Phone Enter links | Enter seasonsofeastvan.com · Enter Design & Art · Read on Substack |
| Design page (placeholder) | Websites & teaching tools. Coming soon. · Illustrations & commissions. Coming soon. |
| Kept | Skip to content · ← Memory Center · Latest entries are on Substack. · Transmissions resume shortly. The Substack link is on its way. |

Notes from the user: GENES is both audio and video; running belongs in DiPartures. The link preview leaves out "design" as written by the user (flagged; their call).

## Screen-reader order (checked against the markup)
"MIKECLDI Memory Center" (h1) → Memory Center fine print → "Seasons of East Van" link + description → "Design and Art" link + description → Design: Websites & teaching tools → Art: Illustrations & commissions → "Writing: [fine print]" link + description → each section: name link, description, "Latest in GENES" list of three posts.
