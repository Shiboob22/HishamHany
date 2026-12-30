'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { gsap } from 'gsap'
import { useReveal } from '@/hooks/useReveal'
import { services } from '@/lib/services'
import { getProject } from '@/lib/projects'
import { DUR, MQ, gsapEase, registerMotion } from '@/lib/motion'

const PRODUCTIONS = services.map(({ slug, num, title, eyebrow, coverProject }) => ({
  slug,
  num,
  title,
  note: eyebrow,
  img: getProject(coverProject)?.image,
}))

const CLIP_HIDDEN = 'inset(100% 0% 0% 0%)'
const CLIP_SHOWN = 'inset(0% 0% 0% 0%)'
/** px between the pointer and the preview's left edge. */
const PREVIEW_OFFSET = 32

/**
 * Index-style services teaser for the home narrative. Each line points at the
 * full production breakdown on /services.
 *
 * Fine pointers: hovering a line dims its siblings and floats that
 * production's cover beside the cursor. The preview is one fixed-size frame;
 * covers wipe up inside it over the previous one (clip-path only), so nothing
 * in the layout ever moves. Touch and reduced motion get the plain list.
 */
export default function ServicesTeaser() {
  const revealRef = useReveal<HTMLDivElement>('breathe', { stagger: '.service-line' })
  const previewRef = useRef<HTMLDivElement>(null)
  const activate = useRef<(i: number) => void>(() => {})
  const hide = useRef<() => void>(() => {})

  useEffect(() => {
    const area = revealRef.current
    const preview = previewRef.current
    if (!area || !preview) return
    registerMotion()
    const mm = gsap.matchMedia()
    mm.add(MQ.pointer, () => {
      const frames = Array.from(preview.querySelectorAll<HTMLElement>('[data-preview]'))
      const follow = { duration: DUR.swift, ease: 'power3.out' }
      const toX = gsap.quickTo(preview, 'x', follow)
      const toY = gsap.quickTo(preview, 'y', follow)
      const touch = { duration: DUR.swift, ease: gsapEase('touch'), overwrite: 'auto' as const }
      let current = -1
      let z = 1
      let primed = false

      // Sits just right of the pointer, never over the title being read.
      gsap.set(preview, { xPercent: 0, yPercent: -50, autoAlpha: 0, scale: 0.9, transformOrigin: 'left center' })
      gsap.set(frames, { clipPath: CLIP_HIDDEN })

      const onMove = (e: PointerEvent) => {
        const r = area.getBoundingClientRect()
        const x = e.clientX - r.left + PREVIEW_OFFSET
        const y = e.clientY - r.top
        // First move lands in place — the preview never flies in from 0,0.
        if (!primed) { primed = true; gsap.set(preview, { x, y }) }
        toX(x)
        toY(y)
      }
      activate.current = (i) => {
        gsap.to(preview, { autoAlpha: 1, scale: 1, ...touch })
        if (i === current || !frames[i]) return
        current = i
        // The new cover rises over the last one; the old stays beneath it.
        gsap.set(frames[i], { zIndex: ++z, clipPath: CLIP_HIDDEN })
        gsap.to(frames[i], { clipPath: CLIP_SHOWN, duration: DUR.reveal, ease: gsapEase(), overwrite: 'auto' })
      }
      hide.current = () => {
        primed = false
        gsap.to(preview, { autoAlpha: 0, scale: 0.9, ...touch })
      }

      area.addEventListener('pointermove', onMove)
      area.addEventListener('pointerleave', hide.current)
      return () => {
        area.removeEventListener('pointermove', onMove)
        area.removeEventListener('pointerleave', hide.current)
        activate.current = () => {}
        hide.current = () => {}
      }
    })
    return () => mm.revert()
  }, [revealRef])

  // Siblings dim while one line has the pointer (or keyboard focus). Opacity
  // lives on the spans: the row itself carries the reveal's inline opacity.
  const dim =
    'transition-opacity duration-swift ease-touch group-hover/list:opacity-[0.35] group-has-[:focus-visible]/list:opacity-[0.35] group-hover:!opacity-100 group-focus-visible:!opacity-100'

  return (
    <section id="services" className="section-pad section-rule">
      <div className="mb-16 max-w-5xl">
        <p className="eyebrow mb-5">
          Productions
        </p>
        <h2 className="font-serif text-display-sm text-fg" style={{ fontWeight: 300 }}>
          What I <em className="text-accent italic">produce</em>
        </h2>
      </div>

      <div ref={revealRef} className="group/list relative">
        {PRODUCTIONS.map(({ slug, num, title, note }, i) => (
          <Link
            key={num}
            href={`/services#${slug}`}
            data-cursor="Services"
            onPointerEnter={() => activate.current(i)}
            className="service-line group flex items-baseline gap-6 md:gap-10 py-6 border-t border-line last:border-b"
          >
            <span className={`eyebrow min-w-[2rem] group-hover:text-accent ${dim}`}>
              {num}
            </span>
            <span className={`font-serif text-[clamp(1.5rem,3.5vw,2.75rem)] text-fg leading-none transition-transform duration-swift ease-touch group-hover:translate-x-3 ${dim}`} style={{ fontWeight: 300 }}>
              {title}
            </span>
            <span className={`hidden md:block ml-auto eyebrow ${dim}`}>
              {note}
            </span>
          </Link>
        ))}

        {/* Cursor-tracking preview — fine pointers only (hidden until the
            matchMedia branch runs). Fixed 4:5 frame: zero layout shift. */}
        <div
          ref={previewRef}
          aria-hidden="true"
          className="invisible pointer-events-none absolute left-0 top-0 z-preview w-[clamp(160px,15vw,240px)] aspect-[4/5] overflow-hidden will-change-transform"
        >
          {PRODUCTIONS.map(({ num, img }) =>
            img ? (
              <div key={num} data-preview="" className="absolute inset-0" style={{ clipPath: CLIP_HIDDEN }}>
                <Image src={img} alt="" fill sizes="240px" className="object-cover" />
              </div>
            ) : null,
          )}
        </div>
      </div>

      <Link
        href="/services"
        data-cursor="View"
        className="magnetic-btn tap-line mt-12 inline-flex items-center gap-3 font-sans text-label-sm uppercase text-accent hover:text-fg transition-colors duration-300 group"
      >
        Process, deliverables &amp; investment
        <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
      </Link>
    </section>
  )
}
