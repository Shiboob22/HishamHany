'use client'

import { useEffect, type RefObject } from 'react'

/**
 * Scroll progress (0..1) of an element, delivered to `onProgress` once per
 * animation frame in which it changed. Nothing re-renders: callers write
 * straight to the DOM. `pin`: a tall element holding a sticky stage (0 when
 * its top meets the viewport top, 1 when its bottom meets the viewport
 * bottom). `flow`: an element in normal flow (0 at its top edge, 1 once it has
 * fully scrolled past). A no-op under reduced motion; `onProgress` must be stable.
 */
export function useScrollProgress(
  ref: RefObject<HTMLElement>,
  onProgress: (p: number) => void,
  mode: 'pin' | 'flow' = 'pin',
) {
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    let last = -1
    const tick = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const span = mode === 'pin' ? r.height - window.innerHeight : r.height
      const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0
      if (p !== last) {
        last = p
        onProgress(p)
      }
    }
    const request = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    request()
    return () => {
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [ref, onProgress, mode])
}
