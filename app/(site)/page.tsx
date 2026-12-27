import type { Metadata } from 'next'
import HomeClient from '@/components/home/HomeClient'
import PortfolioCta from '@/components/home/PortfolioCta'
import { getChapters, getPortfolioPlates } from '@/lib/chapters'

export const metadata: Metadata = {
  alternates: { canonical: '/' },
}

/**
 * Home — server shell. Metadata lives here (client components can't export
 * it). The exhibition is curated server-side (lib/chapters reads image
 * dimensions from disk, which never ship to the client) and handed down as
 * plain data, as are the portfolio button's thumbnails.
 */
export default function Home() {
  return (
    <HomeClient chapters={getChapters()}>
      <PortfolioCta plates={getPortfolioPlates()} />
    </HomeClient>
  )
}
