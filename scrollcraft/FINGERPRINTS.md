# Fingerprints

Every site you build with **scroll-craft** gets one row here, appended after it
ships. The registry exists so your next build can prove it is a different page
rather than a re-skin of one you already made.

This file is **yours**. It starts empty on purpose: the gate is about not
repeating *yourself*, so it has nothing to say until you have built something.

The rules and the gate live in the skill's
`references/uniqueness.md`. Short version:

**A new build must differ from EVERY row below on at least 4 of the 6
dimensions.** Four against each row individually, not four on average across the
table. If a planned build fails, change the plan. Never edit a row to make room
for it.

The six dimensions are: **grammar**, **nav treatment**, **hero device**,
**act-sequence shape**, **close pattern**, **signature move**.

Dimension 6 is free, because a signature move is unique by definition. So the
gate really asks for three more out of the remaining five, and a build that
changes only grammar and world will fail it.

---

## The registry

| Build | Grammar | Nav treatment | Hero device | Act-sequence shape | Close pattern | Signature move | World | Port |
|---|---|---|---|---|---|---|---|---|
| hisham-hany-monograph (2026-12-19) | Continuous world (stills, no video) | Waypoint map along the top (bottom strip on phones), clickable, current stop marked | Five-plane photographic cut-out of a concert crowd; camera dollies through it | 6 legs, 8.6vh + 1 landing, one-sided crossfades through near-black | Arrival at the photographer's portrait; channels and a red "Write a brief" button inside the scene | Exposure dial: one range control re-lights every photo, ground and accent at once | Photographic, Cairo at night, owner's own photographs | Next.js App Router page at /monograph, GSAP ScrollTrigger + Lenis (not the scroll-craft engine) |

---

## What is taken

Add a bullet here whenever a build claims something a later build should avoid
reusing: a grammar, a nav treatment, a close pattern, a signature move, an
act-count-and-length band. The shared columns are what the next build inherits
as a constraint, so writing them down is the whole point.

Nothing is taken yet.

---

## Appending a row

After shipping, add one line to the table and one bullet to **What is taken** if
the build claimed something new. Fill every column. Say what the build shares
with existing rows.

Rows are append-only. A build that has been superseded stays in the table,
because the space it occupies is still occupied.

---

## Worked example

The skill's author kept a registry of twelve builds across eight page grammars.
If you want to see what a filled-in table looks like, and which shapes tend to
collide, read `EXAMPLES.md` in the scroll-craft repository. Treat it as
illustration only: those rows are somebody else's builds and they do **not**
constrain yours.
| editorial | Printed chapters (one pin, then flow) | Fixed hairline bar, tone-flips per ground, progress hairline | 5-plane photographic parallax, title between planes | 1 pinned act + 4 flow chapters | Full-screen bone CTA, one mahogany email link | Hero stage clips down into the first works tile | Photographic (Binghatti stage) | 4600 |
| plate (2026-12-20) | Gallery / catalog (walkable collection) | Standard header plus a sticky credit bar that names the plate in view and links to the index | Two-plane photographic parallax (dome plate, alpha chandelier hung from the frame top), name in its own column, no type over the image | Hero depth, one 200svh pinned three-frame fade, automotive plates, people plates, photographer still, index, then one turn onto Ink (about 13.5 screens measured, index and footer included) | Ink inquiry plate: the series the visitor marked with + Brief are listed and written into the message, posted with a validated references field | Brief builds as you browse (+ Brief marks, assembled at the close) | Photographic, real photographs only | 3100 |
