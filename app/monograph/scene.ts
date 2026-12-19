'use client'

import { useEffect, type RefObject } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * Runs a page's scroll scene inside a gsap.context scoped to `root`, skipped
 * entirely under reduced motion (pages are fully readable without it). After
 * the scene's pins exist, wires every [data-chapter] section to the running
 * header, measuring the pin spacer when a section is pinned.
 */
export function useScene(root: RefObject<HTMLElement>, build: () => void) {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      build()
      const label = document.querySelector('[data-mg-chapter]')
      gsap.utils.toArray<HTMLElement>('[data-chapter]').forEach((el) => {
        const spacer = el.parentElement?.classList.contains('pin-spacer') ? el.parentElement : el
        ScrollTrigger.create({
          trigger: spacer,
          start: 'top center',
          end: 'bottom center',
          onToggle: (s) => {
            if (s.isActive && label) label.textContent = el.dataset.chapter!
          },
        })
      })
    }, root)
    ScrollTrigger.refresh()
    return () => ctx.revert()
    // build is defined inline per page and only runs once per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

export { gsap, ScrollTrigger }
