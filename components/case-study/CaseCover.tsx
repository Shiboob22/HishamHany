'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import Image from 'next/image'
import { gsap } from 'gsap'
import type { Project } from '@/lib/projects'
import { fillSizes } from '@/lib/utils'
import { MOTION, MQ, registerMotion, gsapEase, prefersReducedMotion } from '@/lib/motion'
import { useSlotReveal } from '@/hooks/useSlotReveal'
import { isMorphArrival, morphTransitionName, signalMorphTargetReady } from '@/lib/view-transitions'

/**
 * Full-bleed magazine cover with the shared scroll unveil: the project's hero
 * photograph starts as a centered vertical slot and opens to full-bleed on
 * arrival, while the ink title block holds, then lifts as the reader scrolls.
 * The photo always fills the screen. One taller than the screen starts at its
 * top (or `from`), and the cover holds (.cover-hold in globals.css, one screen at most)
 * while the scroll tilts down to its foot. The category eyebrow and display
 * title still rise through their reveal masks on load. The LCP image of the
 * page — priority.
 *
 * This is also the morph *target*: on a morph arrival useSlotReveal snaps the
 * cover open before signalMorphTargetReady(), so the grid thumbnail grows
 * straight into the full-bleed frame (one gesture) — see lib/view-transitions.ts.
 * Keep the snap ahead of the signal, or the morph lands on the closed slot. The name is set
 * imperatively (not via React style) so it's inert whenever no transition is
 * in flight, and signalMorphTargetReady() tells the dispatcher this frame is
 * painted and safe to capture.
 */
export default function CaseCover({ project, size, from = 0, x = 50, span }: {
  project: Project
  size: { w: number; h: number }
  /** Where a tall photo starts, as a share of its tilt. */
  from?: number
  /** Side a phone's crop keeps, 0 left to 100 right. */
  x?: number
  /** Part of the width (from%, to%) a phone shows whole; the photo shrinks to fit it. */
  span?: [number, number]
}) {
  const share = span ? (span[1] - span[0]) / 100 : 1
  const focusX = span ? span[0] / (1 - share) : x
  const rootRef = useRef<HTMLElement>(null)
  const coverRef = useRef<HTMLDivElement>(null) // clip-path slot→full + scale
  const photoRef = useRef<HTMLDivElement>(null) // whole photo, may be taller than the frame
  const titleRef = useRef<HTMLDivElement>(null) // title block — holds then lifts

  // Arriving by the thumbnail morph, the grown thumbnail already is the open
  // frame: land open, one gesture. Read once; the flag clears when the morph ends.
  const [arrivedByMorph] = useState(isMorphArrival)
  useSlotReveal(
    { section: rootRef, image: coverRef, text: titleRef },
    { autoplayDur: MOTION.reveal.caseAutoplayDur, snap: arrivedByMorph }
  )

  useEffect(() => {
    const el = coverRef.current
    if (!el) return
    el.style.setProperty('view-transition-name', morphTransitionName(project.slug))
    const raf = requestAnimationFrame(() => signalMorphTargetReady())
    return () => {
      cancelAnimationFrame(raf)
      el.style.removeProperty('view-transition-name')
    }
  }, [project.slug])

  // Tilt down the photo while the cover holds. A 3:2 photo barely overflows, so
  // it barely moves; on a phone nothing overflows and nothing holds.
  useEffect(() => {
    const photo = photoRef.current
    if (!photo) return
    registerMotion()
    const mm = gsap.matchMedia()
    mm.add({ immersive: MQ.immersive, pointer: MQ.pointer }, (ctx) => {
      if (!ctx.conditions!.immersive) return
      const foot = () => Math.min(0, photo.parentElement!.offsetHeight - photo.offsetHeight)
      gsap.fromTo(photo, { y: () => foot() * from }, {
        y: foot,
        ease: 'none',
        scrollTrigger: {
          trigger: rootRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: ctx.conditions!.pointer ? MOTION.reveal.scrub : true,
          invalidateOnRefresh: true,
        },
      })
    })
    return () => mm.revert()
  }, [from])

  // On-load masked title reveal. The image's settle-scale is gone — the scroll
  // reveal owns the scale now — leaving this beat as the pure title cascade.
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const lines = root.querySelectorAll('.cover-line')

    if (prefersReducedMotion()) {
      gsap.set(lines, { yPercent: 0 })
      return
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        lines,
        { yPercent: 115 },
        { yPercent: 0, duration: MOTION.dur.hero, ease: gsapEase(), stagger: MOTION.stagger, delay: 0.2 }
      )
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={rootRef}
      className="cover-hold relative w-full"
      style={{ '--ratio': size.w / size.h, '--from': from } as CSSProperties}
    >
      {/* Ink backdrop so the slot opens out of a dark frame and the paper title holds contrast. */}
      <div
        className="cover-stage relative min-h-[92svh] flex items-end overflow-hidden bg-ebony"
      >
        {/* Reveal layer — clip-path opens from a centered vertical slot to
            full-bleed on arrival (useSlotReveal). Inline clip-path is the
            closed state, applied before JS so there's no flash of the full photo. */}
        <div
          ref={coverRef}
          className="cover-media absolute inset-0 will-change-transform"
          style={{
            clipPath: MOTION.reveal.slotInset,
            transform: `scale(${MOTION.reveal.startScale})`,
          }}
        >
          <div
            ref={photoRef}
            data-span={span && ''}
            className="cover-photo absolute inset-x-0 top-0"
            style={{ '--span': share } as CSSProperties}
          >
            <Image
              src={project.image}
              alt={`${project.title} ${project.subtitle ?? ''} — ${project.category} photography${project.client ? ` for ${project.client}` : ''}`}
              fill
              priority
              sizes={fillSizes(size.w, size.h)}
              quality={90}
              className="object-cover"
              style={{ objectPosition: `${focusX}% 50%` }}
            />
          </div>
          {/* Cinematic scrim — keeps the title block, and the header at the top, readable on any frame */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to bottom, rgb(var(--ink-rgb) / 0.62) 3.5rem, rgb(var(--ink-rgb) / 0) 11rem), linear-gradient(to top, rgb(var(--ink-rgb) / 0.82) 0%, rgb(var(--ink-rgb) / 0.25) 42%, rgb(var(--ink-rgb) / 0.12) 100%)',
            }}
          />
        </div>

        {/* Title block — overlaid on the reveal; holds then lifts as it opens */}
        <div
          ref={titleRef}
          className="relative w-full px-6 md:px-12 pb-16 md:pb-20 pt-48 will-change-transform"
        >
          <div className="overflow-hidden">
            <p className="cover-line font-sans text-label-sm uppercase text-paper/70">
              {project.category} · {project.year}
              {project.location ? ` · ${project.location}` : ''}
            </p>
          </div>
          <div className="overflow-hidden mt-4">
            <h1
              className="cover-line font-serif uppercase text-paper leading-[0.87] tracking-tight text-[clamp(2rem,9.5vw,10rem)] md:text-[clamp(3rem,11vw,10rem)]"
              style={{ fontWeight: 400 }}
            >
              {project.title}
            </h1>
          </div>
          {project.subtitle && (
            <div className="overflow-hidden">
              <p
                className="cover-line font-serif italic text-paper/85 text-[clamp(1.5rem,4vw,3.5rem)] leading-[1.05]"
                style={{ fontWeight: 300 }}
              >
                {project.subtitle}
              </p>
            </div>
          )}
          {project.client && (
            <div className="overflow-hidden mt-6">
              <p className="cover-line font-sans text-label-xs uppercase text-paper/70">
                Client — {project.client}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
