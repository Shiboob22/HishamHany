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
 * Plate 01, shown whole. Two planes in one frame, vertical travel only: the dome
 * plate drifts up slowly, the chandelier (true alpha, hung from the top of the
 * photograph) rises faster, so it hangs in front and leaves first. The planes
 * share one 3:2 box fitted inside the screen (never cropped), so the chandelier
 * stays on its anchor at any viewport. The name sits under the photograph.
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
      className="plate-enter relative flex h-[100svh] flex-col overflow-hidden pb-[3.25rem] pt-14"
    >
      <div className="flex min-h-0 flex-1 items-center justify-center">
        <div className="plate-hero__group">
          <div className="relative aspect-[3/2] w-full overflow-hidden">
            <div ref={domeRef} className="plate-layer" style={{ inset: '-6% 0' }}>
              <Image src={DOME} alt={plate.alt} fill priority quality={95} sizes="100vw" className="object-cover" />
            </div>
            <div
              ref={chandelierRef}
              className="plate-layer"
              style={{
                left: '27.6%',
                top: 0,
                width: '44.8%',
                aspectRatio: '1217 / 1327',
              }}
            >
              <Image src={CHANDELIER} alt="" fill priority sizes="45vw" className="object-contain object-top" />
            </div>
          </div>

          <div className="px-6 pt-4 md:px-0">
            <p className="mb-2 font-sans text-label-sm uppercase text-muted">Photographer · Cairo</p>
            <h1
              className="font-serif text-fg text-[clamp(2.75rem,5vw,5rem)] leading-[0.9] tracking-[-0.04em]"
              style={{ fontWeight: 400 }}
            >
              Hisham Hany
              <span className="sr-only">, photographer in Cairo</span>
            </h1>
            <div className="mt-3 flex flex-wrap items-baseline gap-x-6 gap-y-2 font-sans text-label-sm uppercase text-fg">
              <p className="max-w-measure-narrow normal-case tracking-normal text-body-sm text-muted">
                Fashion, automotive, editorial and commercial photography.
              </p>
              <Link href={plate.href} className="link-underline text-fg">
                View series
              </Link>
              <BriefToggle slug={plate.slug} name={plate.credit} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
