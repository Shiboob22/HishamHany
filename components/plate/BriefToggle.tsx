'use client'

import { BRIEF_MAX } from '@/lib/brief-shared'
import { toggleBrief, useBrief } from '@/lib/brief'

/** "+ Brief": marks a series for the inquiry plate at the end of the page. */
export default function BriefToggle({ slug, name, className = '' }: { slug: string; name: string; className?: string }) {
  const brief = useBrief()
  const on = brief.includes(slug)
  const full = !on && brief.length >= BRIEF_MAX
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={`${on ? 'Remove from' : 'Add to'} my brief: ${name}`}
      disabled={full}
      title={full ? `The brief holds ${BRIEF_MAX} series` : undefined}
      onClick={() => toggleBrief(slug)}
      className={`border px-3 py-1 font-sans text-label-sm uppercase transition-colors duration-micro ease-touch disabled:opacity-40 ${
        on ? 'border-fg bg-fg text-bg' : 'border-line-control text-fg hover:border-fg'
      } ${className}`}
    >
      {on ? 'In brief' : '+ Brief'}
    </button>
  )
}
