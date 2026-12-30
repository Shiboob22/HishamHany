import type { MetadataRoute } from 'next'
import { SITE, THEME_COLOR } from '@/lib/site'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.title,
    short_name: SITE.name,
    description: SITE.description,
    start_url: '/',
    display: 'browser',
    // Atelier constants — ink on paper.
    background_color: THEME_COLOR.light,
    theme_color: THEME_COLOR.dark,
    icons: [
      { src: '/icon.svg', type: 'image/svg+xml', sizes: 'any' },
      { src: '/apple-icon.png', type: 'image/png', sizes: '180x180' },
    ],
  }
}
