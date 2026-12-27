'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { MQ, PARALLAX, registerMotion } from '@/lib/motion'

/** % the media layer overhangs its frame, top and bottom (see PARALLAX.frame). */
export const FRAME_BLEED = 5

/**
 * Restrained in-frame drift: the media layer slides PARALLAX.frame yPercent
 * each way as its frame crosses the viewport, inside an overflow-hidden frame.
 * Attach the ref to the media layer, which must overhang the frame by
 * FRAME_BLEED % (top/bottom) so no edge ever shows. Linear and scrubbed — it
 * follows the scroll, never leads it. Off under reduced motion (matchMedia
 * reverts the inline transform if the preference flips).
 */
export function useFrameParallax<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T>(null)

  useEffect(() => {
    const el = ref.current
    const frame = el?.parentElement
    if (!el || !frame) return
    registerMotion()
    const mm = gsap.matchMedia()
    mm.add(MQ.immersive, () => {
      gsap.fromTo(
        el,
        { yPercent: -PARALLAX.frame },
        {
          yPercent: PARALLAX.frame,
          ease: 'none',
          scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true },
        },
      )
    })
    return () => mm.revert()
  }, [])

  return ref
}
