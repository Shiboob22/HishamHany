import { getProject, type Project } from '@/lib/projects'
import { SITE } from '@/lib/site'
import Editorial, { type Work } from './Editorial'

// The hero photograph lands as this project's tile, so it opens the index.
const HERO_SLUG = 'binghatti-cairo-launch-activation'

// Flagship order for the asymmetric index: automotive, real estate, fashion, alternating.
const WORKS = [
  'mercedes-benz-gle-450-detail-study',
  'glitch-goods-street-edition',
  'new-administrative-capital-architectural-editorial',
  'seat-ibiza-dealer-campaign',
  'baby-gang-childrenswear-campaign',
  'volkswagen-jetta-showroom-campaign',
  'glitch-goods-germany-tour-editorial',
]

const toWork = (p: Project): Work => ({
  slug: p.slug,
  title: p.title,
  subtitle: p.subtitle ?? '',
  image: p.image,
  aspect: p.aspect,
  meta: [p.year, p.category, p.client, p.location].filter(Boolean).join(' · '),
  role: p.scope ?? '',
  output: p.output ?? '',
})

export default function EditorialPage() {
  // getProject() returning undefined means a slug drifted from lib/projects.ts: fail the build, not the page.
  const pick = (s: string) => {
    const p = getProject(s)
    if (!p) throw new Error(`editorial: unknown project slug "${s}"`)
    return toWork(p)
  }
  return <Editorial hero={pick(HERO_SLUG)} works={WORKS.map(pick)} email={SITE.email} whatsapp={SITE.social.whatsapp} instagram={SITE.social.instagram} />
}
