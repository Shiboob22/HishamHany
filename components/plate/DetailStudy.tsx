'use client'

import { useCallback, useRef } from 'react'
import BriefToggle from '@/components/plate/BriefToggle'
import Image from 'next/image'
import Link from 'next/link'
import PlateOverlay from '@/components/plate/PlateOverlay'
import { useFullPlate } from '@/hooks/useFullPlate'
import { useScrollProgress } from '@/hooks/useScrollProgress'
import type { Plate } from '@/lib/plates'

/**
 * The held breath, full bleed: the stage pins, opens from a centred band, and
 * three frames of one series fade into each other in place. Opacity is driven
 * by scroll position, so the reader sets the pace. Reduced motion (or no JS)
 * gets the frames as a plain stack.
 */
export default function DetailStudy({ plate, frames }: { plate: Plate; frames: string[] }) {
  const sectionRef = useRef<HTMLElement>(null)
  const mediaRef = useRef<HTMLDivElement>(null)
  const frameRefs = useRef<(HTMLDivElement | null)[]>([])
  const fade = useCallback(
    (p: number) => {
      const pos = p * (frames.length - 1)
      frameRefs.current.forEach((el, i) => {
        // Plateau within a quarter frame of its slot, then a fade to the neighbour.
        if (el) el.style.opacity = String(Math.min(1, Math.max(0, (0.75 - Math.abs(pos - i)) * 2)))
      })
    },
    [frames.length],
  )
  useScrollProgress(sectionRef, fade, 'pin')
  useFullPlate(sectionRef, mediaRef)

  return (
    <section ref={sectionRef} id="plate-detail" data-plate data-credit={plate.credit} className="plate-pin">
      <div className="plate-pin__stage">
        <div ref={mediaRef} className="plate-full__media">
          <div className="plate-stack">
            {frames.map((src, i) => (
              <div key={src} ref={(el) => { frameRefs.current[i] = el }} className="plate-stack__frame">
                <Image
                  src={src}
                  alt={i === 0 ? plate.alt : `${plate.title} ${plate.subtitle}, detail ${i + 1}`}
                  fill
                  quality={90}
                  sizes="100vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>
        <PlateOverlay>
          <p className="mb-4 font-sans text-label-sm uppercase text-muted">{plate.category}</p>
          <h2 className="font-serif text-display text-fg" style={{ fontWeight: 400 }}>
            {plate.title}
          </h2>
          <p className="mt-2 font-serif text-display-sm text-fg/80" style={{ fontWeight: 400 }}>
            {plate.subtitle}
          </p>
          <p className="pointer-events-auto mt-6 flex flex-wrap items-baseline gap-x-6 gap-y-2 font-sans text-label-sm uppercase text-fg">
            <Link href={plate.href} className="link-underline text-fg">
              View series
            </Link>
            <BriefToggle slug={plate.slug} name={plate.credit} />
          </p>
        </PlateOverlay>
      </div>
    </section>
  )
}
