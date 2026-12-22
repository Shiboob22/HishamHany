import Link from 'next/link'
import HeroDomeParallax from '@/components/HeroDomeParallax'
import BriefToggle from '@/components/plate/BriefToggle'
import type { Plate } from '@/lib/plates'

/** Plate 01, full bleed: the dome in four planes, the name hung between chandelier and frieze. */
export default function PlateHero({ plate }: { plate: Plate }) {
  return (
    <section id="plate-01" data-plate data-scene="hero" data-credit={plate.credit} className="plate-enter">
      <HeroDomeParallax alt="Mosque dome in Egypt’s New Administrative Capital: a star-shaped brass chandelier above carved calligraphic friezes">
        <p className="mb-2 font-sans text-label-sm uppercase text-muted">Photographer · Cairo</p>
        <h1
          className="font-serif text-fg text-[clamp(2.75rem,5vw,5rem)] leading-[0.9] tracking-[-0.04em]"
          style={{ fontWeight: 400 }}
        >
          Hisham Hany
          <span className="sr-only">, photographer in Cairo</span>
        </h1>
        <div className="mt-4 flex flex-wrap items-baseline gap-x-6 gap-y-3 font-sans text-label-sm uppercase text-fg">
          <p className="max-w-measure-narrow normal-case tracking-normal text-body-sm text-muted">
            Fashion, automotive, editorial and commercial photography.
          </p>
          <Link href={plate.href} className="link-underline text-fg">
            View series
          </Link>
          <BriefToggle slug={plate.slug} name={plate.credit} />
        </div>
      </HeroDomeParallax>
    </section>
  )
}
