'use client'

import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { getLenis } from '@/lib/lenis'
import { MOTION, MQ, registerMotion } from '@/lib/motion'

/**
 * Horizontal gallery driven by vertical scroll: the section pins and the
 * track translates through its overflow. Outside MQ.gallery (touch devices,
 * narrow viewports, reduced motion) it is a native overflow-x row — the
 * markup (section > track > items) works in both modes.
 *
 * `onProgress` (0–1) fires every scrub tick while the pin is active — writing
 * straight to a ref (as ScrollProgress does) keeps a per-frame progress
 * affordance off React state. It never fires in the native-scroll fallback.
 */
export function useHorizontalGallery<
  S extends HTMLElement = HTMLElement,
  T extends HTMLElement = HTMLDivElement,
>(opts: { onProgress?: (progress: number) => void } = {}) {
  const sectionRef = useRef<S>(null)
  const trackRef = useRef<T>(null)
  const onProgress = opts.onProgress

  // Layout effect: its cleanup unwraps the pin-spacer before React removes the
  // section. A passive one runs after, and removeChild throws.
  useLayoutEffect(() => {
    const section = sectionRef.current
    const track = trackRef.current
    if (!section || !track) return

    registerMotion()
    const distance = () => Math.max(0, track.scrollWidth - section.clientWidth)

    const mm = gsap.matchMedia()
    mm.add(MQ.gallery, () => {
      if (distance() === 0) return
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          // A fixed pin flips position at each end, which Chrome scores as a
          // ~1.0 layout shift; a transform pin never leaves flow. Lenis updates
          // ScrollTrigger in the same tick it scrolls, so it stays in sync.
          pinType: 'transform',
          scrub: MOTION.horizontal.scrub,
          invalidateOnRefresh: true,
          onUpdate: (self) => onProgress?.(self.progress),
        },
      })

      // Tabbing to an item scrolls the page to the point where it is on screen.
      const onFocus = (e: FocusEvent) => {
        const item = e.target as HTMLElement
        const pin = tween.scrollTrigger
        if (!pin || !item.matches(':focus-visible')) return
        const inset = parseFloat(getComputedStyle(track).paddingLeft)
        const offset = item.getBoundingClientRect().left - track.getBoundingClientRect().left - inset
        const y = pin.start + Math.min(offset, distance())
        const lenis = getLenis()
        if (lenis) lenis.scrollTo(y, { immediate: true })
        else window.scrollTo(0, y)
      }
      track.addEventListener('focusin', onFocus)
      return () => track.removeEventListener('focusin', onFocus)
    })
    return () => mm.revert()
  }, [onProgress])

  return { sectionRef, trackRef }
}
