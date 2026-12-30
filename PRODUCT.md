# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two primary audiences with equal weight (confirmed 2026-12-30). Neither wins by default when their needs conflict.

- **Agency creative directors and producers** in Egypt and the Gulf. They are shortlisting a photographer for a client campaign and need to judge the work, the production capability, usage terms and budget fit quickly.
- **Brands hiring directly:** brand owners, marketing managers and car dealerships. They need to see that work like theirs has been done well, and an easy way to start a conversation.

Hisham also uses `/admin` to manage projects and testimonials and read analytics.

## Product Purpose

The portfolio of Hisham Hany, a commercial, automotive and fashion photographer based in Cairo. It exists to win commissions. Success is qualified project briefs and won jobs, not traffic or followers.

## Positioning

Campaign-level detail. Cars and products are photographed as objects of desire, through controlled light and patient detail studies: commercial precision with cinematic atmosphere.

## Operating Context

- Cairo base, with growth markets in Dubai and Riyadh. Commissions worldwide.
- Visitors move from the archive to a case study, then to a brief sent through `/contact`. Email, WhatsApp and phone are the direct alternatives.
- The brief captures project, budget band, usage, location and shoot month, because agencies quote on those terms.
- Five productions are offered: Fashion Campaigns, Automotive, Commercial & Product, Portraits & Headshots, Editorial & Events.
- Client process: Discovery, Creative Direction, Pre-production, Production, Post & Grading, Delivery, Support.

## Capabilities and Constraints

- Public routes: home, portfolio archive with category filter, case studies, services, about, journal, contact.
- Projects come from a static registry (`lib/projects.ts`), with an optional database behind the admin.
- Existing Next.js 14 codebase. GSAP, ScrollTrigger and Lenis are the only motion stack.
- Pricing is inquiry-led. No service prices are published; only the brief's budget bands show figures.
- Portfolio categories: Fashion, Automotive, Commercial, Editorial.
- English only. An Arabic version is deferred until analytics show Arabic search demand.
- A custom domain is deferred. The live address is `hishamhany.vercel.app`.

## Brand Commitments

- Name: Hisham Hany.
- Signature line: "Where light becomes language."
- The photographs are the product. Never distort or regrade them inside a case study.

## Evidence on Hand

Confirmed by Hisham as true and safe to reuse (2026-12-30):

- 6+ years of practice, 200+ campaign visuals, 300+ images per project.
- Clients with logos in `public/images/logos/`: Binghatti, El Koptan, Cairo Opera House, E'laam, Glitch Goods, Glide, Rose Al-Yusuf.
- Glitch Goods accessories campaign: shop page traffic doubled in the first week.

Real work: case studies in `lib/projects.ts`, photography under `public/images/`, and two journal posts in `content/journal/`.

Known inconsistencies, still to resolve:

- The About page says "3 Major Clients" while seven client logos are shown.
- "300+ images per project" sits beside case studies listing between 4 and 44 selects. The copy does not say whether 300+ counts everything delivered or only final selects.

Not available, so do not invent:

- Testimonials. None are in the repository; any real ones live in the database.
- Agency credits, crew lists, equipment lists, usage terms or awards that a project does not already record.

## Product Principles

1. The work leads, and everything else on the page supports it.
2. Serve both buyers: agencies need terms and proof, brands need relevance and an easy first message.
3. Show detail as evidence of the positioning instead of claiming it.
4. Publish only facts that are confirmed or already recorded.
5. Every case study should make starting a brief the obvious next step.

## Accessibility & Inclusion

Existing practice to preserve: reduced-motion support across motion hooks, a skip link, focus moved to main content on route change, contrast tests, and automated axe checks. No formal WCAG target has been set.
