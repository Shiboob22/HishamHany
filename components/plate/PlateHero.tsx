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
 * Plate 01. Two planes in one frame, vertical travel only: the dome plate
 * drifts up slowly, the chandelier (true alpha, hung from the top edge of the
 * frame) rises faster, so it hangs in front and leaves first. No zoom, and no
 * type over the photograph: the name sits in its own column.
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
      className="grid grid-cols-12 gap-x-6 px-6 md:px-20 pt-28 pb-20 lg:min-h-[100svh] lg:items-center"
    >
      <div className="plate-enter col-span-12 lg:col-span-5 order-2 lg:order-1 mt-10 lg:mt-0">
        <p className="font-sans text-label-sm uppercase text-muted mb-8">Photographer · Cairo</p>
        <h1 className="font-serif text-display-lg text-fg" style={{ fontWeight: 400 }}>
          Hisham
          <br />
          Hany
          <span className="sr-only">, photographer in Cairo</span>
        </h1>
        <p className="mt-8 font-sans text-body-sm text-muted max-w-measure-narrow">
          Fashion, automotive, editorial and commercial photography.
        </p>
      </div>

      <figure
        className="plate-enter col-span-12 lg:col-span-6 lg:col-start-7 order-1 lg:order-2 lg:flex lg:flex-col lg:items-start"
        style={{ animationDelay: '120ms' }}
      >
        <div className="plate-frame aspect-[4/5] w-full lg:h-[76svh] lg:w-auto">
          <div ref={domeRef} className="plate-layer" style={{ inset: '-6% 0' }}>
            <Image src={DOME} alt={plate.alt} fill priority sizes="(min-width: 1024px) 48vw, 100vw" className="object-cover" />
          </div>
          <div
            ref={chandelierRef}
            className="plate-layer left-[8%] top-0 w-[84%]"
            style={{ aspectRatio: '1217 / 1327' }}
          >
            <Image src={CHANDELIER} alt="" fill priority sizes="(min-width: 1024px) 40vw, 84vw" className="object-contain object-top" />
          </div>
        </div>
        <figcaption className="mt-4 flex flex-wrap items-baseline gap-x-6 gap-y-2 font-sans text-label-sm uppercase text-muted">
          <span>{plate.credit}</span>
          <Link href={plate.href} className="link-underline text-fg">
            View series
          </Link>
          <BriefToggle slug={plate.slug} name={plate.credit} />
        </figcaption>
      </figure>
    </section>
  )
}
