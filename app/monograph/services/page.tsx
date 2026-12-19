import { projects } from '@/lib/projects'
import { services, workflow } from '@/lib/services'
import ServicesMono from './ServicesMono'

export default function MonographServices() {
  const items = services.map((s) => ({ ...s, cover: projects.find((p) => p.slug === s.coverProject)?.image ?? projects[0].image }))
  return <ServicesMono services={items} workflow={workflow} />
}
