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
export default function CaseCover({ project, size, from = 0, x = 50 }: {
  project: Project
  size: { w: number; h: number }
  /** Where a tall photo starts, as a share of its tilt. */
  from?: number
  /** Side a phone's crop keeps, 0 left to 100 right. */
  x?: number
}) {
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
      const foot = () => photo.parentElement!.offsetHeight - photo.offsetHeight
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
          <div ref={photoRef} className="cover-photo absolute inset-x-0 top-0">
            <Image
              src={project.image}
              alt={`${project.title} ${project.subtitle ?? ''} — ${project.category} photography for ${project.client}`.trim()}
              fill
              priority
              sizes={fillSizes(size.w, size.h)}
              quality={90}
              className="object-cover"
              style={{ objectPosition: `${x}% 50%` }}
            />
          </div>
          {/* Scrim for the header; the title block carries its own. */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to bottom, rgb(var(--ink-rgb) / 0.72) 0%, rgb(var(--ink-rgb) / 0.6) 3.75rem, rgb(var(--ink-rgb) / 0.3) 6.5rem, rgb(var(--ink-rgb) / 0.1) 9.5rem, rgb(var(--ink-rgb) / 0) 13rem), linear-gradient(rgb(var(--ink-rgb) / 0.12) 0 0)',
            }}
          />
        </div>

        {/* Title block — overlaid on the reveal; holds then lifts as it opens */}
        <div
          ref={titleRef}
          className="relative w-full px-gutter pb-[min(4rem,10svh)] md:pb-[min(5rem,10svh)] pt-[--fade] will-change-transform"
          style={{ '--fade': 'min(12rem, 30svh)' } as CSSProperties}
        >
          {/* The text's shade: full strength from the first line down, however tall the
              block is, so every line passes 4.5:1 on a white photo. Runs past the
              block to cover the strip a phone's toolbar uncovers. */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 -bottom-[50lvh] -z-10"
            style={{ background: 'linear-gradient(to bottom, rgb(var(--ink-rgb) / 0) 0, rgb(var(--ink-rgb) / 0.4) calc(var(--fade) * 0.55), rgb(var(--ink-rgb) / 0.68) var(--fade))' }}
          />
          <div className="overflow-hidden">
            <p className="cover-line font-sans text-label-sm uppercase text-paper/90">
              {project.category} · {project.year}
              {project.location ? ` · ${project.location}` : ''}
            </p>
          </div>
          {/* 8.5: ADMINISTRATIVE, the longest word, in ems, so the mask never cuts it.
              Masks from below only, so an accent on a capital (É) is not cut off. */}
          <div className="mt-4 [clip-path:inset(-2.5rem_0_0)]">
            <h1
              className="cover-line font-serif uppercase text-paper leading-[0.87] tracking-tight text-[length:max(9.5vw,min(2rem,10vw))] md:text-[length:min(11vw,10rem,20svh,calc((100vw-2*var(--gutter))/8.5))]"
              style={{ fontWeight: 400 }}
            >
              {project.title}
            </h1>
          </div>
          {project.subtitle && (
            <div className="overflow-hidden">
              <p
                className="cover-line font-serif italic text-paper/90 text-[clamp(1.5rem,4vw,3.5rem)] leading-[1.05]"
                style={{ fontWeight: 300 }}
              >
                {project.subtitle}
              </p>
            </div>
          )}
          <div className="overflow-hidden mt-6">
            <p className="cover-line font-sans text-label-xs uppercase text-paper/90">
              Client — {project.client}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
