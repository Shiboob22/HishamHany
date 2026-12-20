// Server-only (getGallery reads the gallery manifest from disk). The curated
// plates of the home page: which series, in which order, with which credit.
import { getGallery } from '@/lib/galleries'
import { getProject, projects, type Project } from '@/lib/projects'
import type { BriefEntry } from '@/lib/brief-shared'

export interface Plate {
  slug: string
  href: string
  title: string
  subtitle?: string
  category: string
  /** Route A credit line: TITLE · SUBTITLE · YEAR (client is S0 data, still open). */
  credit: string
  src: string
  alt: string
}

function toPlate(slug: string, src?: string): Plate {
  const p = getProject(slug) as Project
  if (!p) throw new Error(`Unknown project slug: ${slug}`)
  const name = p.subtitle ? `${p.title} ${p.subtitle}` : p.title
  return {
    slug,
    href: `/work/${slug}`,
    title: p.title,
    subtitle: p.subtitle,
    category: p.category,
    credit: `${name} · ${p.year}`,
    src: src ?? p.image,
    alt: `${name}, ${p.category.toLowerCase()} photography`,
  }
}

/** Three detail frames from the Mercedes-Benz series (stitching, vents, star). */
const MERCEDES_DETAILS = [
  '/images/Automotive/GLE-450/GLE450_car-016.JPG',
  '/images/Automotive/GLE-450/GLE450_car-013.JPG',
  '/images/Automotive/GLE-450/GLE450_car-037.JPG',
]

export function getHomePlates() {
  const mercedes = toPlate('mercedes-benz-gle-450-detail-study')
  const gallery = getGallery(mercedes.src)
  return {
    hero: toPlate('new-administrative-capital-architectural-editorial'),
    mercedes,
    // Fall back to the series' first frames if the curated ones ever leave the manifest.
    details: MERCEDES_DETAILS.every((d) => gallery.includes(d)) ? MERCEDES_DETAILS : gallery.slice(0, 3),
    automotive: [
      toPlate('seat-ibiza-dealer-campaign'),
      toPlate('volkswagen-jetta-showroom-campaign'),
      toPlate('glide-electric-scooter-launch'),
    ],
    people: [
      toPlate('glitch-goods-germany-tour-editorial'),
      toPlate('hands-of-clay-documentary-essay'),
    ],
  }
}

/** Every series, lean, for the brief list and the draft message. */
export function getBriefCatalog(): BriefEntry[] {
  return projects.map((p) => {
    const name = [p.title, p.subtitle].filter(Boolean).join(' ')
    return { slug: p.slug, name, credit: `${name} · ${p.year}`, src: p.image }
  })
}
