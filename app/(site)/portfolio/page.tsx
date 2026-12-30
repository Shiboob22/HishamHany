import type { Metadata } from 'next'
import { Suspense } from 'react'
import PortfolioClient, { PortfolioArchive } from '@/components/portfolio/PortfolioClient'
import { gridProjects } from '@/lib/projects'
import { SITE, portfolioJsonLd } from '@/lib/site'

export const metadata: Metadata = {
  title: `Fashion & Automotive Photography Portfolio, Cairo | ${SITE.name}`,
  description:
    'Selected fashion, automotive, commercial, and editorial photography: campaigns and case studies by Hisham Hany, Cairo.',
  alternates: { canonical: '/portfolio' },
}

/**
 * Portfolio archive. The client component reads ?category= via
 * useSearchParams (hence the Suspense boundary) so filtered views are
 * shareable and survive a hard refresh. The fallback is the unfiltered archive
 * itself, so the static HTML ships the heading and every case-study link
 * instead of an empty boundary.
 */
export default function PortfolioPage() {
  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-bg text-fg">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            portfolioJsonLd(gridProjects.map((p) => ({ name: p.title, url: `/work/${p.slug}` })))
          ),
        }}
      />
      <Suspense fallback={<PortfolioArchive active="All" />}>
        <PortfolioClient />
      </Suspense>
    </main>
  )
}
