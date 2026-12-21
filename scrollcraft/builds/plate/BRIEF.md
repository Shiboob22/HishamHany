# BRIEF: Hisham Hany, "Plate" redesign (Route A)

**Interviewed 2026-12-20** in two rounds of multiple-choice questions in Claude Code. Quoted lines are the options the owner picked, verbatim. Lines marked *Authored* were not asked: they come from the Route A brand book (Design System artifact, chosen 14 Dec) or from the audit of the live site.

*Evidence:*
- Hisham Hany is a photographer in Cairo working in fashion, automotive, editorial and commercial work.
- 19 projects in `lib/projects.ts`; the owner's photographs are in `public/images`.
- The Route A rules: Paper #ECE7DC, Ink #16140F, Ultramarine #2421C9; Bodoni Moda with Spline Sans Mono; 600 ms ease-out fades and short vertical slides; no zooms, spins or bounces; no type over photographs; every image credited `CLIENT · TITLE · YEAR`; projects run as series of three or more.
- Sign-offs S0 (facts) and S1 (strategy) are still open.
- No kie.ai key, so nothing is generated.

## The eight topics

1. **Vibe** *(Authored, from Route A)*: printed, catalogued, one light placed. References: the plate section of a photo book; a gallery checklist; a lab print order form.
2. **Journey**: "Walkable collection": "Each project is a labelled plate (CLIENT · TITLE · YEAR, per Route A). The index is the navigation and jumps to any plate. The page ends on an inquiry plate set like one more label." Order: "Commercial + automotive first".
3. **Energy** *(Authored)*: calm throughout, as Route A requires. One held breath at the pinned detail study, then the largest change of the page at the close.
4. **Feeling and the moment**: "My brief, already written": "At the close the page turns to Ink and the photo series you marked slide up into one inquiry plate, credited and ready to send."
5. **The thing no other site does**: "Brief builds as you browse".
6. **Range**: "Live inside Route A". That puts it in the editorial and premium-minimal families, with the accent held to 5%. Scope: "Home + case studies". Language: "English now, RTL-ready".
7. **Structure**: distinct plates in a walkable collection, not one continuous world.
8. **Assets**: the owner's photographs. Plate 01 is "Dome + chandelier": the clean dome plate (`concept/hero-dome.webp`, 2400x1600) plus the alpha chandelier cut-out (`concept/hero-chandelier.webp`, 1217x1327, RGBA). Nothing generated.

## Feeling curve (home, six acts)

| Act | Feeling | What causes it |
|---|---|---|
| 1 Plate 01 | assurance | The New Capital dome slides up behind the hanging chandelier (vertical travel only). The name sits in its own column; the HH draws in once. |
| 2 Detail study | held attention | The frame holds while three Mercedes-Benz details fade into each other in place. |
| 3 Automotive | appetite | SEAT, Volkswagen and Glide arrive on the grid, each frame credited, with "+ Brief" on every label. |
| 4 People | warmth | Fashion and documentary at closer range: two series side by side. |
| 5 The photographer | trust | A portrait and a plain label (who, where, the five productions). Nothing moves. |
| 6 Your brief | ownership, resolved | The ground turns to Ink. The series you marked slide up into one plate with the fields and Start a project, and it holds. |

## Peak

"I marked the photos I liked while I scrolled, and at the end the page had already written my brief with them in it." This is act 6, the largest span on the page (3.0 of about 10.2 viewport heights).

## Tell-someone sentence

It's the site where you mark the photos you like as you scroll, and the last page is your brief, already written.

## Authored silence

Act 5 holds still on purpose: no motion for about 0.8 viewport heights, so the turn to Ink in act 6 lands. There is no empty viewport anywhere; a blank screen is a defect.

## Change log

- 2026-12-20: home plates go full bleed (cover, clip-path reveal). Owner chose type over the photograph for these plates, so "no type over photographs" now applies to case studies and refit pages only. Labels sit on a bottom scrim, clear of the credit bar.
- 2026-12-20: Mercedes, SEAT and Volkswagen plates become layered scenes (pinned, parts assemble by vertical slide and fade). Layers are the owner-supplied cut-outs, registered to one 3:2 frame; whole frame shown on phones. components/plate/DetailStudy.tsx is now unused.
- Layered scenes extended: parts travel 40 to 100% of the frame height; Glitch Goods, Hands of Clay and Glide (portrait, panned) now assemble from layers; a New Administrative Capital layered scene follows the dome hero (the hero itself is unchanged).
- Mercedes and Glitch Goods scenes rebuilt from corrected layers (merc2-*, glitch2-*); the earlier merc-* and glitch-* parts stay on disk, unused.
- Full-bleed crop reversed: every home plate (hero and layered scenes) is shown whole, fitted inside the screen at its own ratio, label under the photo; clip reveal and floor drift removed; pins shortened to 240svh. Type no longer sits over photographs on home.
