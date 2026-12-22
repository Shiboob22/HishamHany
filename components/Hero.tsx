'use client'

import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'
import Image from 'next/image'
import { gsap } from 'gsap'
import { useIntroPhase } from '@/components/MotionProvider'
import { markHeroSettled } from '@/lib/preload'
import {
  APERTURE,
  CHAPTER,
  DUR,
  HERO_DEPTH,
  LOAD,
  MQ,
  POINTER,
  STAGGER,
  getIntensity,
  gsapEase,
  registerMotion,
} from '@/lib/motion'

/** The opening photograph — symmetric, so the intro's centred window lands on it. */
export const HERO_IMAGE = {
  src: '/hero/bg.jpg',
  alt: 'Looking up into an ornate dome: a star-shaped chandelier hangs beneath carved gilded patterns',
}

/**
 * The photograph unstacked into four registered cut-outs, far to near. The
 * headline sits between the chandelier and the framing (see the copy's z).
 */
const LAYERS = [
  { depth: 'bg', src: HERO_IMAGE.src },
  { depth: 'mid', src: '/hero/mid.png' },
  { depth: 'hero', src: '/hero/hero.png' },
  { depth: 'fg', src: '/hero/fg.png' },
] as const

/** Every layer overhangs the stage so depth travel never shows an edge. */
const BLEED = { top: -HERO_DEPTH.bleed, bottom: -HERO_DEPTH.bleed }

function layer(l: (typeof LAYERS)[number]) {
  const bg = l.depth === 'bg'
  return (
    <div key={l.depth} data-depth={l.depth} className="hero-layer absolute inset-0">
      <Image
        src={l.src}
        alt={bg ? HERO_IMAGE.alt : ''}
        aria-hidden={bg ? undefined : true}
        fill
        priority
        // Taller-than-3:2 screens crop by height, so the photo renders ~1.5× the viewport height wide.
        sizes="(max-aspect-ratio: 3/2) 160vh, 100vw"
        quality={90}
        className="object-cover object-center"
        {...(bg ? { onLoad: markHeroSettled, onError: markHeroSettled } : {})}
      />
    </div>
  )
}

/**
 * The opening scene. Full-bleed photograph on the ink stage, identity copy in
 * the upper left on a static scrim — kept clear of the calligraphy band along
 * the photograph's lower third. The photo is the LCP element: it paints at
 * full opacity from the first frame and only ever moves by transform.
 *
 * Choreography is shared with the Loader through the intro phase: on
 * "opening" the photo settles from the window's overscale while the name rises
 * line by line; scroll recession is driven by the chapter journey
 * (useChapterScroll), which owns every scene's exit.
 */
export default function Hero({ stageRef }: { stageRef?: RefObject<HTMLElement> }) {
  const ownStageRef = useRef<HTMLElement>(null)
  const stage = stageRef ?? ownStageRef
  const copyRef = useRef<HTMLDivElement>(null)
  const revealRef = useRef<gsap.core.Timeline | null>(null)
  const phase = useIntroPhase()

  // ── Intro reveal: starts as the bars part, finishes if the reader skips.
  useEffect(() => {
    if (phase === 'opening' && !revealRef.current) {
      const media = stage.current?.querySelectorAll('.hero-media')
      const copy = copyRef.current
      if (!media?.length || !copy) return
      registerMotion()
      const ease = gsapEase()
      const tl = gsap.timeline()
      tl.fromTo(media, { scale: APERTURE.startScale }, { scale: CHAPTER.restScale, duration: LOAD.open, ease }, 0)
        .fromTo(
          copy.querySelectorAll('.hero-line'),
          // Painted from the first frame (it is the LCP), tucked below its
          // masks here — while the bars still cover it — then risen. y: 0
          // keeps any stray px offset out of the transform.
          { yPercent: 110, y: 0 },
          { yPercent: 0, duration: DUR.cinematic, ease, stagger: STAGGER.lines },
          LOAD.open * LOAD.copyAt,
        )
        .fromTo(
          copy.querySelectorAll('.hero-fade'),
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: DUR.reveal, ease, stagger: STAGGER.lines },
          LOAD.open * LOAD.copyAt + DUR.swift,
        )
      revealRef.current = tl
    }
    // A skipped intro lands on "entered" with the reveal mid-flight: finish it.
    // (Natural release also lands on "entered" — only a skip, which sets
    // data-intro=done first, may jump the timeline.)
    if (phase === 'entered' && document.documentElement.dataset.intro === 'done') revealRef.current?.progress(1)
  }, [phase, stage])

  useEffect(() => () => { revealRef.current?.kill() }, [])

  // ── Understated pointer drift — fine pointers with motion allowed only, the
  //    photo layer only, never past the overscan the photo rests at.
  useEffect(() => {
    const el = stage.current
    const drift = el?.querySelectorAll('.scene-drift')
    if (!el || !drift?.length) return
    const mm = gsap.matchMedia()
    mm.add(MQ.pointer, () => {
      const q = { duration: POINTER.dur, ease: gsapEase() }
      const toX = gsap.quickTo(drift, 'x', q)
      const toY = gsap.quickTo(drift, 'y', q)
      const onMove = (e: PointerEvent) => {
        const k = POINTER.hero * getIntensity()
        toX(-(e.clientX / window.innerWidth - 0.5) * 2 * k)
        toY(-(e.clientY / window.innerHeight - 0.5) * 2 * k)
      }
      el.addEventListener('pointermove', onMove)
      return () => el.removeEventListener('pointermove', onMove)
    })
    return () => mm.revert()
  }, [stage])

  return (
    <div id="hero-section" className="hero-hold relative">
      <section
        ref={stage}
        aria-labelledby="hero-title"
        data-scene="hero"
        data-cursor-plain=""
        className="hero-stage stage-scope relative h-[100svh] min-h-[560px] overflow-hidden"
      >
        {/* The layer that recedes as chapter 1 rises over the hero. */}
        <div data-stacked-seam="hero" className="scene-recede absolute inset-0">
          {/* Back group (far layers + scrim) and front group (framing) share every
              transform, so they stay registered; the copy sits between them. */}
          <div className="hero-media absolute inset-0 z-0 will-change-transform">
            <div className="scene-drift absolute inset-0">
              <div className="absolute inset-x-0" style={BLEED}>
                {LAYERS.slice(0, 3).map(layer)}
                {/* Static legibility scrim: over the chandelier, under the framing — never animated. */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(160deg, rgb(var(--ink-rgb) / 0.82) 0%, rgb(var(--ink-rgb) / 0.55) 30%, rgb(var(--ink-rgb) / 0) 62%)',
                  }}
                />
              </div>
            </div>
          </div>
          <div className="hero-media absolute inset-0 z-20 pointer-events-none will-change-transform">
            <div className="scene-drift absolute inset-0">
              <div className="absolute inset-x-0" style={BLEED}>{LAYERS.slice(3).map(layer)}</div>
            </div>
          </div>

          <div
            ref={copyRef}
            className="hero-copy relative z-10 flex flex-col items-start px-gutter pt-[max(7.5rem,16svh)]"
          >
            <h1 id="hero-title" className="normal-case text-paper" style={{ letterSpacing: '-0.035em', lineHeight: 0.9 }}>
              <span className="block overflow-hidden pb-[0.06em]">
                <span className="hero-line block font-serif text-display-lg">Hisham</span>
              </span>
              <span className="block overflow-hidden pb-[0.06em]">
                <span className="hero-line block font-serif text-display-lg">Hany</span>
              </span>
              <span className="sr-only">, photographer in Cairo</span>
            </h1>

            <p className="hero-fade mt-6 font-sans text-body-sm text-paper/70">
              Fashion · Automotive · Cinematic
            </p>

            <nav aria-label="Jump to" className="hero-fade mt-10 flex items-center gap-8">
              <a href="#work" className="tap-target link-underline group inline-flex items-center gap-3 font-sans text-body-sm text-paper">
                Scroll to the work
                <span aria-hidden="true" className="hero-cue relative block h-6 w-px overflow-hidden bg-paper/30">
                  <span className="hero-cue-dot absolute inset-x-0 top-0 h-2 bg-paper" />
                </span>
              </a>
              <a href="#index" className="tap-target link-underline font-sans text-body-sm text-paper/70 hover:text-paper transition-colors duration-swift ease-touch">
                Index
              </a>
            </nav>
          </div>

          <div className="scene-dim absolute inset-0 z-30 bg-ink opacity-0 pointer-events-none" aria-hidden="true" />
        </div>
      </section>
    </div>
  )
}
