import { projects } from '@/lib/projects'
import { SITE } from '@/lib/site'
import HomeMono, { type Stop } from './HomeMono'

// The night, in flight order. Each stop is a real project; the image is the one the
// camera pushes into, and `focus` is where its darkest edge sits (the seam goes through it).
const ROUTE: { slug: string; image?: string; focus: string; word: string }[] = [
  { slug: 'mercedes-benz-gle-450-detail-study', image: '/images/Automotive/GLE-450/GLE450_car-005.JPG', focus: '50% 38%', word: 'Chrome' },
  { slug: 'seat-ibiza-dealer-campaign', focus: '50% 70%', word: 'Showroom' },
  { slug: 'new-administrative-capital-architectural-editorial', focus: '50% 42%', word: 'Gold' },
  { slug: 'glitch-goods-germany-tour-editorial', focus: '52% 35%', word: 'Street' },
]

export default function MonographHome() {
  const stops: Stop[] = ROUTE.map((r) => {
    const p = projects.find((x) => x.slug === r.slug)!
    return {
      slug: p.slug,
      image: r.image ?? p.image,
      focus: r.focus,
      word: r.word,
      title: p.title,
      subtitle: p.subtitle ?? '',
      facts: [p.category, p.client, p.year, p.location].filter(Boolean).join(' · '),
      line: (p.description ?? '').split(/(?<=\.)\s/)[0],
    }
  })
  const channels = [
    { k: 'Email', v: SITE.email, href: `mailto:${SITE.email}` },
    { k: 'WhatsApp', v: SITE.phone, href: SITE.social.whatsapp },
    { k: 'Instagram', v: '@hishamhany.ph', href: SITE.social.instagram },
    { k: 'Behance', v: 'hishamhany1', href: SITE.social.behance },
  ]
  return <HomeMono stops={stops} channels={channels} />
}
