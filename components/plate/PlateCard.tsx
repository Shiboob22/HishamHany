'use client'

import { useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import BriefToggle from '@/components/plate/BriefToggle'
import PlateOverlay from '@/components/plate/PlateOverlay'
import { useFullPlate } from '@/hooks/useFullPlate'
import type { Plate } from '@/lib/plates'

/**
 * One full-bleed plate. The photograph opens from a centred band to the full
 * width as it rises (scrubbed clip-path), then holds. `pan`: for a portrait
 * photo, the section pins and the frame travels down the photograph so none of
 * it is cut for good. The label sits over a scrim at the foot.
 */
export default function PlateCard({ plate, pan = false }: { plate: Plate; pan?: boolean }) {
  const sectionRef = useRef<HTMLDivElement>(null)
  const mediaRef = useRef<HTMLDivElement>(null)
  useFullPlate(sectionRef, mediaRef, pan)
  return (
    <div ref={sectionRef} data-plate data-credit={plate.credit} className={`plate-full${pan ? ' plate-full--pan' : ''}`}>
      <figure className="plate-full__stage">
        <div ref={mediaRef} className="plate-full__media">
          <Image
            src={plate.src}
            alt={plate.alt}
            fill
            quality={90}
            sizes="100vw"
            className={`object-cover ${pan ? 'plate-pan-img' : ''}`}
          />
        </div>
        <Link
          href={plate.href}
          className="absolute inset-0"
          aria-label={`${plate.title} ${plate.subtitle ?? ''}, view series`.trim()}
        />
        <PlateOverlay>
          <figcaption className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
            <h3 className="font-serif text-display-sm text-fg" style={{ fontWeight: 400 }}>
              {plate.title}
            </h3>
            <p className="font-sans text-label-sm uppercase text-muted">{plate.category}</p>
            <BriefToggle slug={plate.slug} name={plate.credit} className="pointer-events-auto" />
          </figcaption>
        </PlateOverlay>
      </figure>
    </div>
  )
}
