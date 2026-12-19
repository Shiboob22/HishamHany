'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Lenis from 'lenis'
import { gsap, ScrollTrigger } from './scene'

const NAV = [
  { href: '/monograph/work', label: 'Contents' },
  { href: '/monograph/about', label: 'About' },
  { href: '/monograph/services', label: 'Services' },
  { href: '/monograph/contact', label: 'Colophon' },
]

/** Book furniture shared by every monograph page: running header, folio, smooth scroll. */
export default function MonoChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const lenisRef = useRef<Lenis | null>(null)
  const folio = useRef<HTMLSpanElement>(null)
  const bar = useRef<HTMLElement>(null)

  useEffect(() => {
    // Mobile address-bar show/hide resizes the viewport; don't re-measure pins on it.
    ScrollTrigger.config({ ignoreMobileResize: true })
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight
      // One folio per half screen — reads like turning pages.
      if (folio.current) folio.current.textContent = String(Math.floor(scrollY / (innerHeight / 2)) + 1).padStart(3, '0')
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`
    }
    addEventListener('scroll', onScroll, { passive: true })
    onScroll()

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => removeEventListener('scroll', onScroll)
    const lenis = new Lenis({ lerp: 0.09 })
    lenisRef.current = lenis
    Object.assign(window, { mgLenis: lenis }) // the home page's stop map scrolls through it
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (t: number) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      removeEventListener('scroll', onScroll)
      gsap.ticker.remove(tick)
      lenis.destroy()
    }
  }, [])

  // New page, new book opening: start at the top.
  useEffect(() => {
    lenisRef.current?.scrollTo(0, { immediate: true, force: true })
    scrollTo(0, 0)
  }, [pathname])

  return (
    <div className={pathname === '/monograph' ? 'mg mg--world' : 'mg'}>
      <header className="mg-head">
        <Link href="/monograph" className="mg-head-title">
          Hisham Hany <em>· Monograph</em>
        </Link>
        <span className="mg-head-chapter" data-mg-chapter aria-hidden>
          Cover
        </span>
        <nav aria-label="Monograph">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={pathname.startsWith(n.href) ? 'page' : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>
      </header>
      <main id="main">{children}</main>
      <div className="mg-folio" aria-hidden>
        <span>Vol. 01</span>
        <span>
          p. <b ref={folio}>001</b>
        </span>
        <i ref={bar} />
      </div>
    </div>
  )
}
