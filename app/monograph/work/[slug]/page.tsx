import { notFound } from 'next/navigation'
import { projects, getProject, getAdjacent } from '@/lib/projects'
import { getGallery } from '@/lib/galleries'
import CaseMono from './CaseMono'

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }))
}

export default function MonographChapter({ params }: { params: { slug: string } }) {
  const project = getProject(params.slug)
  if (!project) notFound()
  const next = getAdjacent(project.slug)!.next
  const sequence = project.editorial?.sequence ?? getGallery(project.image)
  // Spreads are pairs of plates; the hero already opens the chapter.
  const plates = sequence.filter((src) => src !== project.image).slice(0, 10)
  const index = projects.findIndex((p) => p.slug === project.slug)
  return <CaseMono project={project} plates={plates} next={next} chapter={index + 1} />
}
