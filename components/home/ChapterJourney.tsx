'use client'

import { useRef } from 'react'
import type { RefObject } from 'react'
import Chapter from '@/components/home/Chapter'
import type { ChapterData } from '@/lib/chapters'
import { useChapterScroll } from '@/hooks/useChapterScroll'

/**
 * The exhibition: an ordered list of full-screen scenes. Server-rendered and
 * legible as markup; useChapterScroll layers the motion on (and drives the
 * hero's exit, since chapter 1 is what rises over it).
 */
export default function ChapterJourney({
  chapters,
  heroRef,
}: {
  chapters: ChapterData[]
  heroRef?: RefObject<HTMLElement>
}) {
  const listRef = useRef<HTMLOListElement>(null)
  useChapterScroll(listRef, heroRef)

  return (
    <section id="work" aria-labelledby="work-title" className="chapters stage-scope relative">
      {/* Feathers chapter 1's leading edge as it rises over the held hero — faded in by the
          hero exit (useChapterScroll), so at rest the frieze reads in full. */}
      <div aria-hidden="true" className="chapters-lead pointer-events-none absolute inset-x-0 bottom-full h-[22lvh] bg-gradient-to-b from-transparent to-ink opacity-0" />
      <h2 id="work-title" className="sr-only">
        Selected work
      </h2>
      <ol ref={listRef} className="m-0 p-0">
        {chapters.map((chapter, i) => (
          // The first two plates load with the page, so scrolling into them never shows a gap.
          <Chapter key={chapter.slug} chapter={chapter} eager={i < 2} />
        ))}
      </ol>
    </section>
  )
}
