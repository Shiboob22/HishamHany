## Hisham Hany home page: design critique

*Reviewed in one pass instead of two independent reviews, because separate reviewers are only started when you ask for them.*

### The short version
The photography leads, and the page feels like walking through a dark gallery. The trouble is in the controls around it. The settings panel can't be closed by clicking away or pressing Escape, the open menu hides its own close button in the light theme, and the menu doesn't fit short or narrow screens. Phones also download about 1.5 MB of hero photos before anything else. Fixing the controls and the hero weight is the biggest gain, and none of it needs a new look.

### Does it feel made for Hisham Hany?
Yes. The four-layer dome photograph, the viewfinder intro, the lens that opens onto the About section and the ink and paper palette belong to this photographer. Another studio could not reuse the page without rebuilding it.

The automated scan flagged 48 items at desktop size and 35 on a phone. It agreed with the design review on tiny text. Only the scan caught the low-contrast photo caption and the single-word last line in the footer title. Most of its other contrast flags were text caught mid-fade; measured at rest they pass. It also flagged the cream background, italic serif headings and small labels above headings, which are deliberate parts of this identity.

### What's working
- **The pictures do the selling.** Each project gets a full screen, a short caption and one link.
- **The motion has a careful fallback.** Reduced motion, no JavaScript and keyboard use all keep the content readable, and nothing shifts while loading.
- **One clear next step.** Contact is reachable from the header, the menu and the end of the page.

### Fix first (6)
**The settings panel won't close.**
Clicking the page or pressing Escape does nothing, and the open panel blocks the menu button. The only way out is the small icon that opened it. The invisible click-away layer is trapped inside the header, so it covers a 76px strip instead of the page.
Fix: close on any press outside or on Escape, and return focus to the icon.
Where: `components/HeaderControls.tsx:51-64`.

**In the light theme, the open menu hides its own logo and close button.**
Both stay cream on a cream menu, at every size tested.
Fix: use the page's normal colours in the header while the menu is open.
Where: `components/Navigation.tsx:82-89`.

**The menu doesn't fit short or narrow screens.**
On a phone held sideways, links fall below the screen and can't be scrolled to. On a 1440×900 laptop the social links are cut off. On phones 390px wide or less, "PORTFOLIO" loses its last letter or more.
Fix: let the menu scroll, and size the links to the screen width.
Where: `components/Navigation.tsx:222-253`.

**The SEAT caption fades into the photo.**
"Ibiza Dealer Campaign" measures 2.0:1 on desktop; large text needs 3:1.
Fix: strengthen the shading behind that caption.
Where: `components/home/Chapter.tsx:85-92`, the SEAT entry in `lib/chapters.ts:69`.

**The moving client strip can't be paused.**
Motion that runs longer than five seconds needs a pause control (WCAG 2.2.2). Screen readers also hear every client twice.
Fix: add a pause control and hide the duplicate set from screen readers.
Where: `components/ClientsMarquee.tsx`.

**Phones load desktop-size hero photos.**
Four layers arrive at up to 3840px wide, about 1.5 MB, and the opening waits for them. Lighthouse estimates 12.5 s to the largest paint on a slow phone and scores performance 60, below the project's own minimum of 65. The name itself appears quickly; the picture is what waits.
Fix: serve smaller, slightly more compressed layers to phones.
Where: `components/HeroDomeParallax.tsx:46-48`.

### Worth fixing (4)
**A lot of text is 8 to 10px.**
Labels, buttons, the header, the settings panel and the footer are hard to read. The scan counted 33 on desktop and 28 on a phone.
Fix: set an 11px minimum.
Where: `tailwind.config.js:54-55`, plus one-off sizes in the header, menu and settings panel.

**The page counter sits on top of content and shows the wrong section.**
It overlaps the text bottom left and still says "06 / 06" in the Portfolio section.
Fix: hide it once the project scenes end; the progress bar already covers the rest.
Where: `components/ScrollProgress.tsx:118-136`.

**All five service rows open the same place.**
Choosing "Automotive" lands at the top of the Services page.
Fix: link each row to its own section, which already has an address.
Where: `components/home/ServicesTeaser.tsx:113`.

**The logo loses its crossbar at small sizes.**
On standard-density screens the footer and menu marks read as "III".
Fix: draw slightly heavier lines at small sizes.
Where: `components/Logo.tsx`.

### Polish (5)
- **Long empty dark stretch after the client strip.** Shorten the gap before "Where light becomes language."
- **Headings switch between capitals and mixed case.** Pick one style for the About, Services and Contact headings.
- **Email and WhatsApp appear twice in a row.** The contact section and footer repeat them; keep one.
- **On phones the logo sits 9px right of the page margin.** Use the same margin in the header.
- **"Cairo" is alone on the footer title's last line.** Balance the line breaks.

### How different visitors fare
- **A first-time client on a laptop in light theme** opens the menu, can't see how to close it, and finds the social links cut off.
- **Someone testing the edges** opens settings, then can't dismiss it or reach the menu.
- **Someone on a phone between meetings** waits on the hero photos, reads 9px labels and sees "PORTFOLI".
- **Someone using a screen reader** gets sound structure, but hears the client list twice.

### Design health: 15 of 24, acceptable
| | Score | What would raise it |
|---|---|---|
| You can tell what's happening | 3 | The page counter fix |
| Speaks the visitor's language | 3 | Service rows that open their own section |
| Easy to undo and get out | 1 | The settings panel, the menu's close button, the menu fit |
| Consistent | 2 | The menu colours, one heading style |
| Prevents mistakes | n/a | No input on this page |
| Nothing to remember | 3 | Readable label sizes |
| Fast for people who come back | n/a | A portfolio visit, not a repeated task |
| Nothing unnecessary | 3 | The repeated contact details, the empty stretch |
| Helps recover from errors | n/a | Nothing here can fail for the visitor |
| Help when it's needed | n/a | No help needed to browse |

### Worth thinking about
- Do visitors to a photographer's site need an accent colour picker and a cursor switch, or only the theme toggle?
- The page is about 15 screens long. Which project scene would a busy client miss least?
- Should the light theme exist on home at all, when most of the page is dark in both?

## Whole site: technical audit

| # | Dimension | Score | Key finding |
|---|---|---|---|
| 1 | Accessibility | 2 | Settings panel can't be dismissed; client strip can't be paused |
| 2 | Performance | 2 | 1.5 MB of hero layers on phones; Lighthouse performance 60 |
| 3 | Theming | 2 | Header unreadable over the light menu and over case-study covers |
| 4 | Responsive design | 2 | Menu overflows short and narrow screens |
| 5 | Implementation integrity | 3 | Coherent system, with some unused code left behind |
| **Total** | | **11/20** | **Acceptable** |

### Implementation Integrity Verdict
Pass. Colour, type and motion come from shared tokens, and the custom scenes are specific to this photographer. The scan found one stock pattern in the source, gradient text in `components/ui/sticky-scroll.tsx:126`, and nothing uses that file.

### Executive Summary
- Audit Health Score: **11/20** (Acceptable)
- Issues: 18 (P0: 0, P1: 7, P2: 6, P3: 5)
- Most important: settings panel, menu colours, menu fit, header over case-study covers, hero weight
- Next: fix the P1 group, then type size and touch targets, then re-audit

### Detailed Findings by Severity

**[P1] The settings panel won't close**
- Location: `components/HeaderControls.tsx:51-64`, every page
- Category: Accessibility
- Impact: outside clicks and Escape do nothing, and the menu button is blocked while it is open. The header's leftover transform traps the click-away layer in a 1440×76 strip.
- Standard: ARIA dialog pattern
- Recommendation: outside press and Escape listener; return focus to the icon
- Suggested command: `/impeccable harden`

**[P1] In the light theme, the open menu hides its own logo and close button**
- Location: `components/Navigation.tsx:82-89`, home only
- Category: Theming
- Impact: cream on cream; visitors can't see how to close the menu
- Standard: WCAG 1.4.3, 1.4.11
- Recommendation: drop the dark-stage colours while the menu is open
- Suggested command: `/impeccable colorize`

**[P1] The menu doesn't fit short or narrow screens**
- Location: `components/Navigation.tsx:222-253`
- Category: Responsive
- Impact: at 844×390 links are unreachable; at 1440×900 and 1280×720 the social links are cut; "PORTFOLIO" is clipped by 12px at 390 wide and 82px at 320
- Standard: WCAG 1.4.10
- Recommendation: scrolling menu, width-based link size
- Suggested command: `/impeccable adapt`

**[P1] The header disappears over case-study covers**
- Location: `components/case-study/CaseCover.tsx:142-147`, `components/Navigation.tsx`
- Category: Theming
- Impact: "Inquire" measures below 4.5:1 on 17 of 19 desktop covers and 18 of 19 phone covers in light theme, and on 12 and 11 of 19 in dark. The menu icon is below 3:1 on up to 13.
- Standard: WCAG 1.4.3, 1.4.11
- Recommendation: cream header over covers, with a stronger shade along the top edge
- Suggested command: `/impeccable colorize`

**[P1] Two texts fall below minimum contrast**
- Location: SEAT caption, `components/home/Chapter.tsx:85-92` (2.0:1); selected motion option in dark theme, `components/HeaderControls.tsx:104` (2.9:1)
- Category: Accessibility
- Impact: hard to read over a bright photo and at 8px
- Standard: WCAG 1.4.3
- Recommendation: stronger shade on that chapter; ink text on the dark-theme accent
- Suggested command: `/impeccable colorize`

**[P1] The moving client strip can't be paused**
- Location: `components/ClientsMarquee.tsx`
- Category: Accessibility
- Impact: constant motion with no control; screen readers hear each client twice
- Standard: WCAG 2.2.2
- Recommendation: pause control; empty alt text on the duplicate set
- Suggested command: `/impeccable animate`

**[P1] Phones load desktop-size hero photos**
- Location: `components/HeroDomeParallax.tsx:46-48`
- Category: Performance
- Impact: four layers at up to 3840px, about 1.5 MB, all high priority. Lighthouse mobile: performance 60, estimated largest paint 12.5 s, blocking time 430 ms.
- Standard: Core Web Vitals; the project's own minimum score of 65
- Recommendation: smaller `sizes` on phones, quality 75
- Suggested command: `/impeccable optimize`

**[P2] A lot of text is 8 to 10px**
- Location: `tailwind.config.js:54-55`, `HeaderControls.tsx`, `Navigation.tsx`, `HoverIndexList.tsx`, `PostList.tsx`
- Category: Accessibility
- Impact: labels and controls are hard to read, mostly on phones
- Recommendation: 11px minimum
- Suggested command: `/impeccable typeset`

**[P2] Small touch targets**
- Location: contact page social icons (18×18), email and phone links (18px high), footer links (14px high), settings switches (32×16)
- Category: Responsive
- Impact: easy to miss on a phone. Spacing meets the 24px minimum; the 44px comfortable size is not met.
- Standard: WCAG 2.5.5 (AAA)
- Recommendation: reuse the existing `.tap-target` class
- Suggested command: `/impeccable adapt`

**[P2] The page counter covers content**
- Location: `components/ScrollProgress.tsx:118-136`, all desktop pages
- Category: Responsive
- Impact: overlaps the contact form's fields and portfolio photos
- Recommendation: keep it only for the home project scenes
- Suggested command: `/impeccable layout`

**[P2] An empty frame pushes the contact form down**
- Location: `app/(site)/contact/page.tsx:31-33`
- Category: Implementation Integrity
- Impact: "Your frame" is never filled; on phones it takes about 280px above the form
- Recommendation: remove it from the contact page
- Suggested command: `/impeccable distill`

**[P2] Case-study facts are marked up incorrectly**
- Location: `components/case-study/CaseMeta.tsx:39-46`
- Category: Accessibility
- Impact: screen readers don't connect "Client" with its value
- Standard: WCAG 1.3.1
- Recommendation: wrap the list in `<dl>`
- Suggested command: `/impeccable harden`

**[P2] The logo loses its crossbar at small sizes**
- Location: `components/Logo.tsx`, footer (36px) and menu (30px)
- Category: Implementation Integrity
- Impact: reads as "III" on standard-density screens
- Recommendation: heavier hairlines at small sizes
- Suggested command: `/impeccable polish`

**[P3] Unused code**
- Location: `VolkswagenCarShowcase`, `SectionEyebrowLens` and `ui/{sticky-scroll,textarea,badge,label,card,table,select}`, plus about 20 unused styles in `app/globals.css`
- Category: Implementation Integrity
- Impact: none for visitors
- Recommendation: remove after confirmation
- Suggested command: `/impeccable distill`

**[P3] A custom accent colour can become unreadable**
- Location: `components/SettingsProvider.tsx`
- Category: Theming
- Impact: a pale or dark pick is used for text in both themes with no check
- Recommendation: adjust the picked colour until it reads on the background
- Suggested command: `/impeccable colorize`

**[P3] The film grain animates constantly**
- Location: `app/globals.css`, `.grain::after`
- Category: Performance
- Impact: a full-screen layer moves on every page, even at rest
- Recommendation: make it still, or stop it when idle
- Suggested command: `/impeccable optimize`

**[P3] Contact sidebar landmark is nested**
- Location: `app/(site)/contact/page.tsx:48`
- Category: Accessibility
- Impact: minor screen-reader noise
- Recommendation: use a plain `<div>`
- Suggested command: `/impeccable harden`

**[P3] Three browser tests are out of date**
- Location: `tests/e2e/journal.spec.ts:6`, `no-js.spec.ts:17`, `stacked-seams.spec.ts:45`
- Category: Implementation Integrity
- Impact: they fail on the current site because the journal title and the hero's structure have changed
- Recommendation: update them to match
- Suggested command: `/impeccable harden`

### Patterns & Systemic Issues
- The fixed header doesn't track what is behind it: the light menu, case-study covers and the home stage each need different colours.
- Text sizes and hit areas are set one by one, below any shared minimum.

### Positive Findings
- axe found no violations on five of seven page types, in both themes at both sizes.
- No layout shift, no sideways scrolling, 208 KB of scripts on home against a 450 KB budget.
- Contact form errors are clear, move focus correctly, and fall back to email or WhatsApp if sending fails.
- Type check, lint and all 401 unit tests pass.

## Recommended Actions
1. **[P1] `/impeccable harden`**: settings panel dismissal and focus, client strip control
2. **[P1] `/impeccable adapt`**: menu on short and narrow screens, touch targets
3. **[P1] `/impeccable colorize`**: header over the menu and covers, SEAT caption, settings selection
4. **[P1] `/impeccable optimize`**: hero layers on phones
5. **[P2] `/impeccable typeset`**: 11px minimum
6. **[P2] `/impeccable distill`**: empty contact frame, page counter
7. **[P2] `/impeccable polish`**: final pass, logo and spacing

## Polish brief

- **Job:** a client or art director judging the work, usually on a laptop or phone. The photographs lead; the controls should disappear.
- **Direction:** keep the current identity, photos, wording and motion. Fix what gets in the way.
- **Controls:** settings and menu always close, always fit and always read. The header stays legible over any photo or panel.
- **Reading and touch:** 11px minimum text, comfortable tap areas, no counter over content, no empty frame above the contact form.
- **Speed:** lighter hero layers on phones, same picture.
- **Not included:** deleting files, rewriting copy, new sections, shortening the page, changing heading style.
