'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { registerMotion, prefersReducedMotion } from '@/lib/motion'

/**
 * Route A image arrival: a 600 ms ease-out fade with a short vertical slide,
 * once, as the frame enters the viewport. No crop and no zoom. Reduced motion
 * shows the image plainly.
 */
export function useProgressiveImage<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (prefersReducedMotion()) {
      gsap.set(el, { opacity: 1, y: 0 })
      return
    }

    registerMotion()
    const ctx = gsap.context(() => {
      gsap.from(el, {
        opacity: 0,
        y: 24,
        duration: 0.6,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      })
    }, el)
    return () => ctx.revert()
  }, [])

  return ref
}
