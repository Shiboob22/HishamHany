import Image from 'next/image'
import Link from 'next/link'
import BriefToggle from '@/components/plate/BriefToggle'
import PlateReveal from '@/components/plate/PlateReveal'
import type { Plate } from '@/lib/plates'

/** One labelled plate: the frame, then a label that states facts. */
export default function PlateCard({
  plate,
  aspect = 'aspect-[3/2]',
  className = '',
  sizes = '(min-width: 1024px) 50vw, 100vw',
}: {
  plate: Plate
  aspect?: string
  className?: string
  sizes?: string
}) {
  return (
    <div data-plate data-credit={plate.credit} className={className}>
      <PlateReveal>
        <figure>
          <Link href={plate.href} className="block" aria-label={`${plate.title} ${plate.subtitle ?? ''}, view series`.trim()}>
            <div className={`plate-frame ${aspect} w-full`}>
              <Image src={plate.src} alt={plate.alt} fill sizes={sizes} className="object-cover" />
            </div>
          </Link>
          <figcaption className="mt-4">
            <p className="font-sans text-label-sm uppercase text-muted">{plate.category}</p>
            <h3 className="mt-2 font-serif text-display-sm text-fg" style={{ fontWeight: 400 }}>
              {plate.title}
            </h3>
            <p className="mt-1 font-sans text-label-sm uppercase text-muted">{plate.credit}</p>
            <BriefToggle slug={plate.slug} name={plate.credit} className="mt-4" />
          </figcaption>
        </figure>
      </PlateReveal>
    </div>
  )
}
