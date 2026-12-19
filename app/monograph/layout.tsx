import type { Metadata } from 'next'
import MonoChrome from './MonoChrome'
import './monograph.css'

// Concept preview only: kept out of the (site) group (own chrome) and out of search.
export const metadata: Metadata = {
  title: 'Hisham Hany — Monograph (concept)',
  robots: { index: false },
}

export default function MonographLayout({ children }: { children: React.ReactNode }) {
  return <MonoChrome>{children}</MonoChrome>
}
