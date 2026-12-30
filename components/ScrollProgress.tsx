'use client'

import { useEffect, useRef, useState } from 'react'
import { CHAPTER_EVENT, type ChapterEventDetail } from '@/hooks/useChapterScroll'

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Top scroll-progress bar on every route, rAF-driven off the document scroll
 * position (works with Lenis, which scrolls the window) and written straight
 * to the DOM — no per-frame React state.
 *
 * While a home chapter holds the stage, a quiet counter names it ("03 / 06",
 * from useChapterScroll's live geometry). It fades out while scenes change
 * hands, so it never crosses arriving copy, and is absent on other pages.
 */
export default function ScrollProgress() {
  const fillRef = useRef<HTMLDivElement>(null)
  const [scene, setScene] = useState<ChapterEventDetail & { on: boolean }>({ index: -1, total: 0, on: false })

  useEffect(() => {
    const onScene = (e: Event) => {
      const detail = (e as CustomEvent<ChapterEventDetail>).detail
      // Leaving keeps the last number, so it fades rather than blanks.
      setScene((prev) => (detail.index < 0 ? { ...prev, on: false } : { ...detail, on: true }))
    }
    window.addEventListener(CHAPTER_EVENT, onScene)
    return () => window.removeEventListener(CHAPTER_EVENT, onScene)
  }, [])

  useEffect(() => {
    let raf = 0
    let last = -1
    const update = () => {
      raf = 0
      const doc = document.documentElement
      const max = doc.scrollHeight - window.innerHeight
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      const permille = Math.round(p * 1000)
      if (permille !== last) {
        last = permille
        if (fillRef.current) fillRef.current.style.transform = `scaleX(${p})`
      }
    }
    // Coalesce bursts of scroll/resize events into one rAF write, and do
    // nothing at all while the page is at rest.
    const schedule = () => { if (!raf) raf = requestAnimationFrame(update) }
    schedule()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  return (
    <>
      <div className="scroll-progress-track" aria-hidden="true">
        <div ref={fillRef} className="scroll-progress-fill" />
      </div>
      {scene.index >= 0 && (
        <div
          className={`fixed bottom-10 left-10 z-progress hidden md:flex short:hidden items-baseline gap-2 pointer-events-none mix-blend-difference transition-opacity duration-swift ${scene.on ? 'opacity-100' : 'opacity-0'}`}
          aria-hidden="true"
        >
          <span className="font-serif italic text-paper text-lg tabular-nums leading-none">{pad(scene.index + 1)}</span>
          <span className="font-sans text-label-xs text-paper/70 tabular-nums">/ {pad(scene.total)}</span>
        </div>
      )}
    </>
  )
}
