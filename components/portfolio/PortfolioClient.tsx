'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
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
import { morphTransitionName, transitionState } from '@/lib/view-transitions'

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
  // Photos already chosen by a click are simply there: scroll reveals belong to
  // the first arrival, and a filtered grid must never wait on one.
  const [arrivedOn] = useState(active)
  const [switched, setSwitched] = useState(false)
  if (!switched && active !== arrivedOn) setSwitched(true)

  // Runs after the cards' own effects, so the new grid is settled when the
  // view transition captures it.
  const committed = useRef<(() => void) | null>(null)
  const runs = useRef(0)
  useEffect(() => {
    if (switched) ScrollTrigger.refresh() // the page above the grid changed height
    committed.current?.()
    committed.current = null
  }, [active, switched])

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

  // Photos on screen before and after glide from their old place to the new
  // one, strip and grid alike; everything else cross-fades.
  const setCategory = (c: Filter) => {
    if (c === active) return
    const run = ++runs.current
    const before = nameFramesOnScreen()
    transitionState('filter', async () => {
      await new Promise<void>((resolve) => {
        committed.current?.()
        committed.current = resolve
        setTimeout(resolve, 800) // never hold the page if the update is lost
        window.history.replaceState(null, '', c === 'All' ? '/portfolio' : `/portfolio?category=${c}`)
      })
      nameFramesOnScreen(before)
    }).then(() => {
      // A newer change owns the names now.
      if (run === runs.current) restoreFrameNames()
    })
  }

  const indexItems = filtered.map((p) => ({
    title: p.subtitle ? `${p.title} — ${p.subtitle}` : p.title,
    meta: `${p.category} · ${p.client} · ${p.year}`,
    img: p.image,
    href: `/work/${p.slug}`,
  }))

  return (
    <>
      <PageHeader eyebrow={`Portfolio — ${projects.length} projects`} title="Selected" accent="Works" />

      <section className="px-gutter pb-16">
        {/* Category rail — shareable filter state */}
        <nav aria-label="Filter by category" className="flex flex-wrap gap-x-8 gap-y-tap border-t border-line pt-6">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              aria-pressed={active === c}
              className={`tap-line group font-sans text-label-sm uppercase transition-colors duration-300 ${
                active === c ? 'text-accent' : 'text-muted hover:text-fg'
              }`}
            >
              {c}
              <sup className="ml-1.5 font-sans text-[1em] text-muted group-hover:text-muted">
                {counts.get(c)}
              </sup>
            </button>
          ))}
        </nav>
      </section>

      {/* Featured horizontal beat — only on the unfiltered archive */}
      {active === 'All' && <FeaturedStrip />}

      {/* Editorial cover grid */}
      <section aria-label={`${active} projects`} className="px-gutter pb-section-sm pt-16">
        <div className="grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p, i) => (
            <PortfolioCard key={p.slug} project={p} index={i} reveal={!switched} />
          ))}
        </div>
      </section>

      {/* Hover-preview index of the same set */}
      <section className="px-gutter pb-section-sm section-rule pt-16">
        <h2 className="eyebrow mb-10">Index</h2>
        <HoverIndexList items={indexItems} />
      </section>
    </>
  )
}

const photoFrames = () => Array.from(document.querySelectorAll<HTMLElement>('[data-photo]'))

/** Gives one on-screen frame per project its transition name (optionally only
 *  those in `among`) and takes it from the rest: names must be unique. */
function nameFramesOnScreen(among?: Set<string>): Set<string> {
  const named = new Set<string>()
  for (const el of photoFrames()) {
    const slug = el.dataset.photo!
    const r = el.getBoundingClientRect()
    const onScreen = r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth
    const use = onScreen && !named.has(slug) && (!among || among.has(slug))
    if (use) named.add(slug)
    el.style.setProperty('view-transition-name', use ? morphTransitionName(slug) : 'none')
  }
  return named
}

/** Back to rest: grid frames keep their name for the morph into a case study. */
function restoreFrameNames() {
  for (const el of photoFrames()) {
    if (el.closest('.featured-strip')) el.style.removeProperty('view-transition-name')
    else el.style.setProperty('view-transition-name', morphTransitionName(el.dataset.photo!))
  }
}

function PortfolioCard({ project, index, reveal }: { project: (typeof projects)[number]; index: number; reveal: boolean }) {
  const tilt = useTilt<HTMLAnchorElement>({ rotX: 7, rotY: 9 })
  const revealRef = useScrollReveal<HTMLDivElement>({ enabled: reveal })
  const curtainRef = useReveal<HTMLDivElement>('curtain', { enabled: reveal })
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
          data-photo={project.slug}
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
              sizes="(max-width: 639px) 100vw, (max-width: 1024px) 50vw, 33vw"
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
              {project.category} · {project.client} · {project.year}
            </p>
          </div>
        </div>
      </Link>
    </div>
  )
}
