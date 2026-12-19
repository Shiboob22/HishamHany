'use client'

import { Fragment, useEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { Work } from './Editorial'

/* ───────────────────────────────────────────────────────────────────────────
 * LAYERS: drop your transparent PNG/WebP planes here, back to front.
 * Every plane is the same frame size (registered pixel-for-pixel), cover-fit.
 *
 *   depth     0 = horizon, 1 = touching the lens. Documentation for you; order = z.
 *   initialY  yPercent at the start of the unfold
 *   targetY   yPercent at the end of the unfold
 *   scale     [from, to]
 *   opacity   [from, to]   (start below 1 for planes that should reveal, e.g. light)
 *   x         [from, to] xPercent, optional
 *
 * Near planes travel and grow the most; far planes barely move. That spread IS the depth.
 * ─────────────────────────────────────────────────────────────────────────── */
export type Layer = {
  src: string
  alt: string
  depth: number
  initialY: number
  targetY: number
  scale: [number, number]
  opacity: [number, number]
  x?: [number, number]
}

const DIR = '/images/monograph/stage'

export const LAYERS: Layer[] = [
  { src: `${DIR}/far.webp`, alt: '', depth: 0, initialY: 0, targetY: -2, scale: [1.02, 1.06], opacity: [1, 1] },
  { src: `${DIR}/mid.webp`, alt: '', depth: 0.3, initialY: 0, targetY: -3, scale: [1.02, 1.1], opacity: [1, 1] },
  {
    src: `${DIR}/stage.webp`,
    alt: 'A singer on stage before the pyramids at the Binghatti Cairo launch',
    depth: 0.5,
    initialY: 0,
    targetY: -4,
    scale: [1.02, 1.16],
    opacity: [1, 1],
  },
  { src: `${DIR}/crowd.webp`, alt: '', depth: 0.8, initialY: 0, targetY: 26, scale: [1.02, 1.5], opacity: [1, 0] },
  { src: `${DIR}/hand.webp`, alt: '', depth: 1, initialY: 0, targetY: 22, scale: [1.02, 1.9], opacity: [1, 0], x: [0, -28] },
]

/** The headline is placed directly after this layer index, so every nearer plane passes in front of it. */
const TITLE_AFTER = 0

const SPECIALISMS = ['Fashion', 'Automotive', 'Editorial', 'Corporate headshots', 'Real estate', 'Product']

// Timeline beats, as fractions of the pinned scroll (the section is 280svh: 180svh of travel).
const HOLD = 0.12 // the first frame stays intact
const UNFOLD = 0.58 // planes separate over this span
const HANDOFF = 0.72 // the stage closes into its index tile over CLOSE, then holds
const CLOSE = 0.2

export default function HeroStage({ tile }: { tile: Work }) {
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = root.current!
    el.classList.add('is-live') // grows the section to its scroll length only when the scene will run

    const mm = gsap.matchMedia()
    mm.add({ wide: '(min-width: 768px)', narrow: '(max-width: 767px)' }, (c) => {
      // Where the stage lands: the first tile of the index. Matches .ed-hero-tile in CSS.
      const tileInset = c.conditions!.wide ? 'inset(13% 45% 9% 5% round 2px)' : 'inset(15% 6% 36% 6% round 2px)'
      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: true },
      })

      gsap.utils.toArray<HTMLElement>('.ed-layer', el).forEach((node, i) => {
        const L = LAYERS[i]
        tl.fromTo(
          node,
          { yPercent: L.initialY, xPercent: L.x?.[0] ?? 0, scale: L.scale[0], opacity: L.opacity[0] },
          { yPercent: L.targetY, xPercent: L.x?.[1] ?? 0, scale: L.scale[1], opacity: L.opacity[1], duration: UNFOLD },
          HOLD,
        )
      })

      tl.to('.ed-hero-title', { yPercent: -35, duration: UNFOLD }, HOLD)
        .fromTo('.ed-spec li', { opacity: 0, y: 12 }, { opacity: 1, y: 0, stagger: 0.04, duration: 0.12, ease: 'power1.out' }, HOLD + 0.06)
        .to(['.ed-hero-title', '.ed-hero-copy'], { opacity: 0, duration: 0.08, ease: 'none' }, HANDOFF - 0.1)
        .fromTo('.ed-hero-stage', { clipPath: 'inset(0% 0% 0% 0% round 0px)' }, { clipPath: tileInset, duration: CLOSE }, HANDOFF)
        .fromTo('.ed-hero-bone', { opacity: 0 }, { opacity: 1, duration: 0.14, ease: 'none' }, HANDOFF)
        .fromTo('.ed-hero-tile', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.1, ease: 'power1.out' }, 0.9)
    })

    ScrollTrigger.refresh()
    return () => {
      mm.revert()
      el.classList.remove('is-live')
    }
  }, [])

  return (
    <section ref={root} className="ed-hero" data-tone="dark" aria-label="Introduction">
      {/* Header turns dark-on-bone once the stage has closed into its tile. */}
      <div className="ed-hero-tone" data-tone="light" aria-hidden />
      <div className="ed-hero-sticky">
        <div className="ed-hero-bone" aria-hidden />
        <div className="ed-hero-stage">
          {LAYERS.map((L, i) => (
            <Fragment key={L.src}>
              <div className="ed-layer">
                <Image src={L.src} alt={L.alt} fill priority={i < 3} sizes="100vw" quality={80} />
              </div>
              {i === TITLE_AFTER && (
                <h1 className="ed-hero-title">
                  Hisham <em>Hany</em>
                </h1>
              )}
            </Fragment>
          ))}
          <div className="ed-hero-copy">
            <p className="ed-mono">Photographer &amp; creative director · Cairo, Egypt</p>
            <ul className="ed-spec ed-mono">
              {SPECIALISMS.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="ed-hero-tile">
          <h2 className="ed-display text-[clamp(2.5rem,6vw,5.5rem)]">
            Selected <em>works</em>
          </h2>
          <p className="ed-mono ed-meta mt-8">{tile.meta}</p>
          <p className="ed-display mt-3 text-[clamp(1.5rem,2.4vw,2.25rem)]">
            {tile.title} <em>{tile.subtitle}</em>
          </p>
          <Link href={`/work/${tile.slug}`} className="ed-link mt-6 inline-block">
            Open case study
          </Link>
        </div>
      </div>
    </section>
  )
}
