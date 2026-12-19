import type { Metadata } from 'next'
import localFont from 'next/font/local'
import './editorial.css'

// Self-hosted like the root faces (OFL, latin variable): the build never fetches from Google.
const interTight = localFont({
  src: '../fonts/InterTight.woff2',
  weight: '300 700',
  variable: '--font-grotesk',
  display: 'swap',
})

// Concept preview only: own chrome, out of search, live site untouched.
export const metadata: Metadata = {
  title: 'Hisham Hany — Editorial (concept)',
  robots: { index: false },
}

export default function EditorialLayout({ children }: { children: React.ReactNode }) {
  return <div className={`ed ${interTight.variable}`}>{children}</div>
}
