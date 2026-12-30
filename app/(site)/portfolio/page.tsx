import { Suspense } from 'react'
import PortfolioClient, { PortfolioArchive } from '@/components/portfolio/PortfolioClient'
import { projects } from '@/lib/projects'
import { SITE, portfolioJsonLd, pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: `Fashion & Automotive Photography Portfolio, Cairo | ${SITE.name}`,
  description:
    'The complete record — fashion, automotive, commercial, and editorial photography. Campaigns and case studies by Hisham Hany, Cairo.',
  path: '/portfolio',
})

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
            portfolioJsonLd(projects.map((p) => ({ name: p.title, url: `/work/${p.slug}` })))
          ),
        }}
      />
      <Suspense fallback={<PortfolioArchive active="All" />}>
        <PortfolioClient />
      </Suspense>
    </main>
  )
}
