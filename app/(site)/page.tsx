import type { Metadata } from 'next'
import BriefClose from '@/components/plate/BriefClose'
import LayerScene from '@/components/plate/LayerScene'
import Photographer from '@/components/plate/Photographer'
import PlateCredit from '@/components/plate/PlateCredit'
import PlateHero from '@/components/plate/PlateHero'
import PlateIndex from '@/components/plate/PlateIndex'
import { getBriefCatalog, getHomePlates } from '@/lib/plates'
import { projects } from '@/lib/projects'
import { SCENES } from '@/lib/scenes'

export const metadata: Metadata = {
  alternates: { canonical: '/' },
}

/**
 * Home, "Plate": a walkable collection. Server shell; only the hero parallax,
 * the pinned detail study, the arrival fades and the credit bar are client code.
 */
export default function Home() {
  const { hero, mercedes, automotive, people } = getHomePlates()
  const [seat, vw, glide] = automotive
  const [first, second] = people
  return (
    <main id="main" tabIndex={-1}>
      <PlateHero plate={hero} />
      <LayerScene plate={hero} scene={SCENES.capital} />
      <LayerScene id="plate-detail" plate={mercedes} scene={SCENES.mercedes} />

      <section aria-label="Automotive">
        <LayerScene plate={seat} scene={SCENES.seat} />
        <LayerScene plate={vw} scene={SCENES.vw} />
        <LayerScene plate={glide} scene={SCENES.glide} />
      </section>

      <section aria-label="People">
        <LayerScene plate={first} scene={SCENES.glitch} />
        <LayerScene plate={second} scene={SCENES.clay} />
      </section>

      <Photographer />
      <PlateIndex />
      <BriefClose catalog={getBriefCatalog()} />
      <PlateCredit count={projects.length} />
    </main>
  )
}
