# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Approach
- Read existing files before writing. Don't re-read unless changed.
- Thorough in reasoning, concise in output.
- Skip files over 100KB unless required.
- No sycophantic openers or closing fluff.
- No emojis or em-dashes.
- Do not guess APIs, versions, flags, commit SHAs, or package names. Verify by reading code or docs before asserting.

## Commands

```bash
npm run dev                          # http://localhost:3000
npm run build                        # regenerates the gallery manifest and dimensions, then next build
npm run lint
npm run typecheck
npm test                             # vitest, node project (tests/unit)
npm run test:component               # vitest, jsdom project (tests/component)
npx vitest run path/to/file.test.ts  # one file; add -t "name" for one test
npx playwright test tests/e2e/menu.spec.ts --project='Desktop Chrome'
```

- Playwright runs against `npm run start`, so build first. The admin specs need `SESSION_SECRET` set on the server.
- The visual project's committed baselines are macOS only.
- After adding photos under `public/images/`, run the build so `gallery-manifest.json` and `gallery-dimensions.json` include them.

## Architecture

**Content.** `lib/projects.ts` is the project registry: one entry creates the archive card, the static `/work/<slug>` page and its metadata. Slugs are generated from title plus subtitle, so renaming a project breaks its URL. `archived: true` keeps a project out of the `/portfolio` grid (`gridProjects`) while its page and sitemap entry stay live. `client` is for a real named client only; the UI hides the row without one, and `scope` holds the engagement type. Home chapters are curated separately in `lib/chapters.ts`, services in `lib/services.ts`, identity and JSON-LD in `lib/site.ts`. Neon Postgres (Drizzle) is optional and backs the admin and testimonials. Public project pages always read the static registry: `getProjectsFromDB()` has no callers, so project edits in the admin do not reach them. Contact mail goes through Resend.

**Theming.** Colour tokens are CSS variables in `app/globals.css`, exposed through `tailwind.config.js`. `[data-theme]` flips `bg`/`fg`, while `ink`/`paper` never change. `.stage-scope` and `.stage-vars` force the dark roles on a subtree: the home stage uses the first, and the header takes the second while it sits over a hero. `tests/unit/design-tokens.test.ts` and `contrast.test.ts` enforce the type floors (labels 12px, body 16px), AA contrast, and the `eyebrow` class over its inline recipe.

**Motion.** GSAP, ScrollTrigger and Lenis. All timings live in `animations/tokens.ts`, re-exported by `lib/motion.ts`; some are mirrored by hand in `app/globals.css`, so change both. Every effect needs a finished state for reduced motion (`prefersReducedMotion()`, `MQ.immersive`) and for no JavaScript.

**Home intro.** An inline script in `app/layout.tsx` sets `html[data-intro]` before paint, and `components/Loader.tsx` then takes over. It plays once per session and must release the page within `LOAD.cap` (800ms).

**Case studies.** `components/case-study/CaseSpread.tsx` lays out the gallery and holds the contact sheet and lightbox. `lib/scenes.ts` declares per-project scroll scenes, and `coverSpan` there names the part of a cover that must stay visible on phones.

**Routing.** Public pages are in `app/(site)/` behind `components/SiteChrome.tsx`; `/admin` is separate and session gated.
