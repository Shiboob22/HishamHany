'use client'

import { useEffect, useRef } from 'react'

/**
 * Route A arrival: a 600 ms ease-out fade with a short vertical slide, once,
 * when the plate enters the viewport. The starting state is CSS-only and gated
 * on html[data-js] (globals.css), so no-JS and reduced-motion readers get the
 * finished page.
 */
export default function PlateReveal({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        el.setAttribute('data-in', '')
        io.disconnect()
      },
      { rootMargin: '0px 0px -10% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} data-plate-reveal className={className}>
      {children}
    </div>
  )
}
