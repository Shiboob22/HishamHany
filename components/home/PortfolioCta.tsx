'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { gsap } from 'gsap'
import type { GalleryImage } from '@/lib/galleries'
import { gridProjects } from '@/lib/projects'
import { MOTION, MQ, registerMotion } from '@/lib/motion'

/** Resting angle of each print while they lie in a pile, degrees. */
const PILE_TILT = [-7, 5, -2, 8, -5]

/**
 * The way into the archive: five covers and one button, all a single link.
 * The prints start in a pile and deal out into a row with the scroll. The row
 * is the markup's own layout, so it stands without JS or with reduced motion.
 */
export default function PortfolioCta({ plates }: { plates: GalleryImage[] }) {
  const rowRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const row = rowRef.current
    if (!row) return
    registerMotion()
    const mm = gsap.matchMedia()
    mm.add(MQ.immersive, () => {
      const prints = Array.from(row.querySelectorAll<HTMLElement>('.portfolio-print'))
      // Layout offsets, not rects: they ignore the transforms being animated.
      gsap.from(prints, {
        x: (_, el: HTMLElement) => row.offsetWidth / 2 - (el.offsetLeft + el.offsetWidth / 2),
        y: (_, el: HTMLElement) => row.offsetHeight / 2 - (el.offsetTop + el.offsetHeight / 2),
        rotation: (i) => PILE_TILT[i % PILE_TILT.length],
        ease: 'none',
        scrollTrigger: {
          trigger: row,
          start: 'top 85%',
          end: 'center 50%',
          scrub: MOTION.horizontal.scrub,
          invalidateOnRefresh: true,
        },
      })
    })
    return () => mm.revert()
  }, [])

  const print = ({ src, w, h }: GalleryImage) => (
    <span key={src} className="portfolio-print block" style={{ flex: `${w / h} 1 0%` }}>
      {/* Decorative: the link is named by its button. */}
      <Image src={src} alt="" width={w} height={h} sizes="(max-width: 768px) 60vw, 30vw" className="block h-auto w-full" />
    </span>
  )

  return (
    <section id="portfolio" aria-labelledby="portfolio-title" className="stage-scope section-pad overflow-x-clip">
      <div className="mb-stack flex items-baseline justify-between gap-8">
        <h2 id="portfolio-title" className="normal-case font-serif text-display text-paper">
          Portfolio
        </h2>
        <p className="font-sans text-body-sm text-paper/70">{gridProjects.length} projects</p>
      </div>

      <Link href="/portfolio" data-cursor="View" className="portfolio-link block text-center">
        {/* One justified row on desktop, two on phones. Each print grows by its
            aspect ratio, so a row shares one height and nothing is cropped. */}
        <span ref={rowRef} className="relative flex flex-col gap-3 md:flex-row md:gap-4">
          <span className="flex gap-3 md:contents">{plates.slice(0, 2).map(print)}</span>
          <span className="flex gap-3 md:contents">{plates.slice(2).map(print)}</span>
        </span>
        <span className="btn-fill btn-cta btn-cta--lg mt-stack">View the portfolio</span>
      </Link>
    </section>
  )
}
