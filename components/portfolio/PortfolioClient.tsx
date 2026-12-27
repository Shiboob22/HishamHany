'use client'

import { useMemo } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { projects, categories, type Category } from '@/lib/projects'
import { registerMotion } from '@/lib/motion'
import { ATTENTION } from '@/animations/tokens'
import { useScrollReveal } from '@/hooks/useScrollReveal'
import { useReveal } from '@/hooks/useReveal'
import { useFrameParallax, FRAME_BLEED } from '@/hooks/useFrameParallax'
import { useTilt } from '@/hooks/useTilt'
import HoverIndexList from '@/components/HoverIndexList'
import PageHeader from '@/components/PageHeader'
import FeaturedStrip from '@/components/portfolio/FeaturedStrip'
import { morphTransitionName } from '@/lib/view-transitions'

registerMotion()

type Filter = (typeof categories)[number]

/** Resolves a ?category= value to a known filter; anything else is 'All'. */
export function toFilter(param: string | null | undefined): Filter {
  return (categories as readonly string[]).includes(param ?? '') ? (param as Filter) : 'All'
}

/**
 * URL-bound entry: reads ?category= so filtered views are shareable and
 * survive a hard refresh. useSearchParams makes this subtree client-only in a
 * static route, so the page renders <PortfolioArchive active="All" /> as the
 * Suspense fallback — the server HTML always carries the full record.
 */
export default function PortfolioClient() {
  const searchParams = useSearchParams()
  return <PortfolioArchive active={toFilter(searchParams.get('category'))} />
}

/**
 * The portfolio archive: masked headline, shareable category rail, an
 * editorial cover grid, and the hover-preview index of everything. Home
 * curates; this page is the complete record.
 */
export function PortfolioArchive({ active }: { active: Filter }) {
  const router = useRouter()

  const filtered = useMemo(
    () => (active === 'All' ? projects : projects.filter((p) => p.category === (active as Category))),
    [active]
  )

  const counts = useMemo(() => {
    const map = new Map<Filter, number>([['All', projects.length]])
    for (const c of categories.slice(1)) {
      map.set(c, projects.filter((p) => p.category === c).length)
    }
    return map
  }, [])

  const setCategory = (c: Filter) => {
    router.replace(c === 'All' ? '/portfolio' : `/portfolio?category=${c}`, { scroll: false })
  }

  const indexItems = filtered.map((p) => ({
    title: p.subtitle ? `${p.title} — ${p.subtitle}` : p.title,
    meta: [p.category, p.client, p.year].filter(Boolean).join(' · '),
    img: p.image,
    href: `/work/${p.slug}`,
  }))

  return (
    <>
      <PageHeader eyebrow={`Portfolio — ${projects.length} projects`} title="Selected" accent="Works" />

      <section className="px-6 md:px-12 pb-16">
        {/* Category rail — shareable filter state */}
        <nav aria-label="Filter by category" className="flex flex-wrap gap-x-8 gap-y-3 border-t border-line pt-6">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              aria-pressed={active === c}
              className={`group font-sans text-label-sm uppercase transition-colors duration-300 ${
                active === c ? 'text-accent' : 'text-muted hover:text-fg'
              }`}
            >
              {c}
              <sup className="ml-1.5 font-sans text-[0.55em] text-muted group-hover:text-muted">
                {counts.get(c)}
              </sup>
            </button>
          ))}
        </nav>
      </section>

      {/* Featured horizontal beat — only on the unfiltered archive */}
      {active === 'All' && <FeaturedStrip />}

      {/* Editorial cover grid */}
      <section aria-label={`${active} projects`} className="px-6 md:px-12 pb-section-sm pt-16">
        <div className="grid gap-x-8 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p, i) => (
            <PortfolioCard key={p.slug} project={p} index={i} />
          ))}
        </div>
      </section>

      {/* Hover-preview index of the same set */}
      <section className="px-6 md:px-12 pb-section-sm section-rule pt-16">
        <p className="eyebrow mb-10">Index</p>
        <HoverIndexList items={indexItems} />
      </section>
    </>
  )
}

function PortfolioCard({ project, index }: { project: (typeof projects)[number]; index: number }) {
  const tilt = useTilt<HTMLAnchorElement>({ rotX: 7, rotY: 9 })
  const revealRef = useScrollReveal<HTMLDivElement>()
  const curtainRef = useReveal<HTMLDivElement>('curtain')
  const parallaxRef = useFrameParallax<HTMLDivElement>()
  const num = String(index + 1).padStart(2, '0')

  return (
    <div style={{ perspective: '1100px' }}>
      <Link
        ref={tilt}
        href={`/work/${project.slug}`}
        data-cursor="View Case"
        aria-label={`View case study — ${project.title} ${project.subtitle ?? ''}`.trim()}
        className="group block"
        style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}
      >
        {/* Fixed ratio from the project's orientation: space is reserved
            before the photo loads, so scroll triggers below never shift. */}
        <div
          className={`relative overflow-hidden bg-fg/5 ${project.aspect === 'landscape' ? 'aspect-[3/2]' : 'aspect-[4/5]'}`}
          style={{
            '--attention-grayscale': ATTENTION.restGrayscale,
            '--attention-contrast': ATTENTION.restContrast,
          } as React.CSSProperties}
          ref={(el) => {
            (curtainRef as React.MutableRefObject<HTMLDivElement | null>).current = el
            el?.style.setProperty('view-transition-name', morphTransitionName(project.slug))
          }}
        >
          {/* Media layer: curtain settle + scroll drift (GSAP). It overhangs
              the frame so the drift never exposes an edge; the hover zoom
              stays on the img, in CSS. */}
          <div
            ref={parallaxRef}
            data-reveal-media=""
            className="absolute inset-x-0 will-change-transform"
            style={{ top: `-${FRAME_BLEED}%`, bottom: `-${FRAME_BLEED}%` }}
          >
            <Image
              src={project.image}
              alt={`${project.title} ${project.subtitle ?? ''}`.trim()}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
              quality={90}
              className="attention-grade object-cover group-hover:scale-[1.03] transition-transform duration-swift ease-premium"
              priority={index < 3}
            />
          </div>
        </div>
        <div ref={revealRef} className="flex items-baseline gap-4 mt-5">
          <span className="font-sans text-label-xs text-muted">{num}</span>
          <div>
            <p className="font-serif text-fg text-xl md:text-2xl leading-tight group-hover:text-accent transition-colors duration-300" style={{ fontWeight: 300 }}>
              {project.title}
              {project.subtitle && <em className="italic text-fg/70"> — {project.subtitle}</em>}
            </p>
            <p className="eyebrow mt-2">
              {[project.category, project.client, project.year].filter(Boolean).join(' · ')}
            </p>
          </div>
        </div>
      </Link>
    </div>
  )
}
