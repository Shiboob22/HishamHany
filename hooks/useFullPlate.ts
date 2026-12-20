'use client'

import { useEffect, type RefObject } from 'react'

const clamp = (n: number) => Math.min(1, Math.max(0, n))

/**
 * Scrubbed clip-path reveal for a full-bleed plate. While the plate rises into
 * view, `--cut` on the media falls 1 to 0 (cubic ease-out), opening the photo
 * from a centred vertical band to the full width; it then holds. With `pan`,
 * a tall section pins and `--pan` runs 0 to 100% so a portrait photo travels
 * top to bottom through the frame. Writes straight to the DOM, one rAF per
 * scroll; no-op under reduced motion (CSS shows the finished plate).
 */
export function useFullPlate(section: RefObject<HTMLElement>, media: RefObject<HTMLElement>, pan = false) {
  useEffect(() => {
    const s = section.current
    const m = media.current
    if (!s || !m || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const tick = () => {
      raf = 0
      const r = s.getBoundingClientRect()
      const vh = window.innerHeight
      m.style.setProperty('--cut', String((1 - clamp((1 - r.top / vh) / 0.85)) ** 3))
      const span = r.height - vh
      if (pan && span > 0) m.style.setProperty('--pan', `${clamp(-r.top / span) * 100}%`)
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
  }, [section, media, pan])
}
