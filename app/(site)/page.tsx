import type { Metadata } from 'next'
import BriefClose from '@/components/plate/BriefClose'
import DetailStudy from '@/components/plate/DetailStudy'
import Photographer from '@/components/plate/Photographer'
import PlateCard from '@/components/plate/PlateCard'
import PlateCredit from '@/components/plate/PlateCredit'
import PlateHero from '@/components/plate/PlateHero'
import PlateIndex from '@/components/plate/PlateIndex'
import { getBriefCatalog, getHomePlates } from '@/lib/plates'
import { projects } from '@/lib/projects'

export const metadata: Metadata = {
  alternates: { canonical: '/' },
}

/**
 * Home, "Plate": a walkable collection. Server shell; only the hero parallax,
 * the pinned detail study, the arrival fades and the credit bar are client code.
 */
export default function Home() {
  const { hero, mercedes, details, automotive, people } = getHomePlates()
  const [seat, vw, glide] = automotive
  const [first, second] = people
  return (
    <main id="main" tabIndex={-1}>
      <PlateHero plate={hero} />
      <DetailStudy plate={mercedes} frames={details} />

      <section aria-label="Automotive" className="px-6 md:px-20 py-24 grid grid-cols-12 gap-x-6 gap-y-24 lg:gap-y-40">
        <PlateCard plate={seat} className="col-span-12 lg:col-span-7 lg:col-start-6" sizes="(min-width: 1024px) 58vw, 100vw" />
        <PlateCard plate={vw} className="col-span-12 lg:col-span-7" sizes="(min-width: 1024px) 58vw, 100vw" />
        <PlateCard plate={glide} className="col-span-12 lg:col-span-6 lg:col-start-7" />
      </section>

      <section aria-label="People" className="px-6 md:px-20 py-24 grid grid-cols-12 gap-x-6 gap-y-16">
        <PlateCard plate={first} aspect="aspect-[4/5]" className="col-span-12 md:col-span-6" sizes="(min-width: 768px) 46vw, 100vw" />
        <PlateCard plate={second} aspect="aspect-[4/5]" className="col-span-12 md:col-span-6 md:mt-40" sizes="(min-width: 768px) 46vw, 100vw" />
      </section>

      <Photographer />
      <PlateIndex />
      <BriefClose catalog={getBriefCatalog()} />
      <PlateCredit count={projects.length} />
    </main>
  )
}
