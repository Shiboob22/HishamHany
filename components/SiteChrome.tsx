'use client'

import dynamic from 'next/dynamic'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import RouteWipe from '@/components/RouteWipe'
import { MotionProvider } from '@/components/MotionProvider'

// Animation-heavy chrome skips SSR; Navigation renders on the server so the
// header (and its links) are in the initial HTML of every page.
const SmoothScroll   = dynamic(() => import('@/components/SmoothScroll'),   { ssr: false })
const ScrollProgress = dynamic(() => import('@/components/ScrollProgress'),  { ssr: false })

/** Shared chrome for every public route, home included. The site is "entered" immediately. */
export default function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <MotionProvider entered>
      {/* Side-effect chrome — none of these may wrap `children`, or the page
          content would drop out of the server-rendered HTML (ssr: false). */}
      <RouteWipe />
      <ScrollProgress />
      <SmoothScroll />
      <Navigation />
      {children}
      <Footer />
    </MotionProvider>
  )
}
