import type { Metadata } from 'next'
import ScrollConcept from './ScrollConcept'

// Concept preview only: kept out of the (site) group so it has no chrome and no index entry.
export const metadata: Metadata = { title: 'Concept — Exposure', robots: { index: false } }

export default function ConceptPage() {
  return <ScrollConcept />
}
