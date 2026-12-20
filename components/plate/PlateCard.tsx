import Image from 'next/image'
import Link from 'next/link'
import BriefToggle from '@/components/plate/BriefToggle'
import PlateReveal from '@/components/plate/PlateReveal'
import type { Plate } from '@/lib/plates'

/**
 * One labelled plate, one screen tall. The whole frame is shown (contain, never
 * cropped) on a paper mat; the label sits below the photograph, not over it.
 */
export default function PlateCard({ plate }: { plate: Plate }) {
  return (
    <div data-plate data-credit={plate.credit} className="min-h-[100svh] flex">
      <PlateReveal className="flex w-full">
        <figure className="flex w-full flex-col px-6 md:px-20 pt-16 pb-14">
          <Link
            href={plate.href}
            className="plate-frame block flex-1 min-h-[50svh]"
            aria-label={`${plate.title} ${plate.subtitle ?? ''}, view series`.trim()}
          >
            <Image src={plate.src} alt={plate.alt} fill sizes="100vw" className="object-contain" />
          </Link>
          <figcaption className="mt-4 flex flex-wrap items-baseline gap-x-6 gap-y-2">
            <h3 className="font-serif text-display-sm text-fg" style={{ fontWeight: 400 }}>
              {plate.title}
            </h3>
            <p className="font-sans text-label-sm uppercase text-muted">{plate.category}</p>
            <p className="font-sans text-label-sm uppercase text-muted">{plate.credit}</p>
            <BriefToggle slug={plate.slug} name={plate.credit} />
          </figcaption>
        </figure>
      </PlateReveal>
    </div>
  )
}
