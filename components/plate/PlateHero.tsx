'use client'

import { useCallback, useRef } from 'react'
import BriefToggle from '@/components/plate/BriefToggle'
import Image from 'next/image'
import Link from 'next/link'
import { useScrollProgress } from '@/hooks/useScrollProgress'
import type { Plate } from '@/lib/plates'

const DOME = '/images/concept/hero-dome.webp'
const CHANDELIER = '/images/concept/hero-chandelier.webp'

/**
 * Plate 01, full bleed. Two planes in one frame, vertical travel only: the dome
 * plate drifts up slowly, the chandelier (true alpha, hung from the top of the
 * photograph) rises faster, so it hangs in front and leaves first. The planes
 * share one 3:2 box that covers the screen, so the chandelier stays on its
 * anchor at any viewport. The name sits over a scrim at the foot.
 */
export default function PlateHero({ plate }: { plate: Plate }) {
  const sectionRef = useRef<HTMLElement>(null)
  const domeRef = useRef<HTMLDivElement>(null)
  const chandelierRef = useRef<HTMLDivElement>(null)
  const move = useCallback((p: number) => {
    if (domeRef.current) domeRef.current.style.transform = `translate3d(0, ${-p * 5}%, 0)`
    if (chandelierRef.current) chandelierRef.current.style.transform = `translate3d(0, ${-p * 30}%, 0)`
  }, [])
  useScrollProgress(sectionRef, move, 'flow')

  return (
    <section
      ref={sectionRef}
      id="plate-01"
      data-plate
      data-credit={plate.credit}
      className="plate-enter relative h-[100svh] overflow-hidden"
    >
      <div
        className="absolute left-1/2 top-1/2 aspect-[3/2] -translate-x-1/2 -translate-y-1/2"
        style={{ width: 'max(100vw, 150svh)' }}
      >
        <div ref={domeRef} className="plate-layer" style={{ inset: '-6% 0' }}>
          <Image src={DOME} alt={plate.alt} fill priority quality={90} sizes="max(100vw, 150svh)" className="object-cover" />
        </div>
        <div
          ref={chandelierRef}
          className="plate-layer"
          style={{ left: '27.6%', top: 0, width: '44.8%', aspectRatio: '1217 / 1327' }}
        >
          <Image src={CHANDELIER} alt="" fill priority sizes="45vw" className="object-contain object-top" />
        </div>
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-bg/80 to-transparent" />
      <div className="plate-over plate-scrim absolute inset-x-0 bottom-0 px-6 pb-14 pt-48 md:px-20">
        <p className="mb-6 font-sans text-label-sm uppercase text-muted">Photographer · Cairo</p>
        <h1 className="font-serif text-display-lg text-fg" style={{ fontWeight: 400 }}>
          Hisham
          <br />
          Hany
          <span className="sr-only">, photographer in Cairo</span>
        </h1>
        <div className="mt-6 flex flex-wrap items-baseline gap-x-6 gap-y-2 font-sans text-label-sm uppercase text-fg">
          <p className="max-w-measure-narrow normal-case tracking-normal text-body-sm text-muted">
            Fashion, automotive, editorial and commercial photography.
          </p>
          <Link href={plate.href} className="link-underline text-fg">
            View series
          </Link>
          <BriefToggle slug={plate.slug} name={plate.credit} />
        </div>
      </div>
    </section>
  )
}
