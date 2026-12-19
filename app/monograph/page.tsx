import { projects } from '@/lib/projects'
import { services } from '@/lib/services'
import HomeMono from './HomeMono'

export default function MonographHome() {
  const spreads = projects.filter((p) => p.featured)
  const chapters = services.map((s) => ({
    ...s,
    cover: projects.find((p) => p.slug === s.coverProject)?.image ?? spreads[0].image,
  }))
  return <HomeMono spreads={spreads} chapters={chapters} />
}
