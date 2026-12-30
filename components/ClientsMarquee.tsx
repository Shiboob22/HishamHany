'use client'

import { useEffect, useRef, useState } from 'react'
import { MOTION } from '@/lib/motion'
import { useStackedSeam } from '@/hooks/useStackedSeam'

const logos = [
  { src: '/images/logos/binghatti.svg',      alt: 'Binghatti',         h: 160, themed: true },
  { src: '/images/logos/koptan.svg',         alt: 'El Koptan Cars',    h: 92,  themed: true },
  { src: '/images/logos/cairo-opera-house.png', alt: 'Cairo Opera House', h: 60,  themed: true },
  { src: '/images/logos/elaam.png',          alt: "E'laam",            h: 48,  themed: true },
  { src: '/images/logos/glitch-goods.svg',   alt: 'Glitch Goods',      h: 110, themed: true },
  { src: '/images/logos/glide.svg',          alt: 'Glide',             h: 110, noFilter: true },
  { src: '/images/logos/rose-al-yusuf.svg',  alt: 'Rose Al-Yusuf',     h: 160, noFilter: true },
]

export default function ClientsMarquee() {
  const track = [...logos, ...logos]
  const [paused, setPaused] = useState(false)

  // Stacked seam: the strip dims and shrinks slightly as the lookbook slides
  // over. No rotation — a tipping 170px band reads as breakage, not depth.
  const sectionRef = useRef<HTMLElement>(null)
  useStackedSeam({ trigger: sectionRef, target: sectionRef, rotate: false })

  // The loop rests while the strip is off screen.
  const [away, setAway] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => setAway(!entry.isIntersecting))
    io.observe(sectionRef.current!)
    return () => io.disconnect()
  }, [])

  return (
    <section
      ref={sectionRef}
      data-stacked-seam="marquee"
      style={{
        position: 'relative',
        overflow: 'hidden',
        padding: '4px 0',
        borderTop: '1px solid rgba(255,255,255,0.08)',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
      }}
    >
      <div
        className="clients-marquee-track [--logo:0.65] md:[--logo:1]"
        style={{
          display: 'flex',
          width: 'max-content',
          animation: `marquee-scroll ${MOTION.ambient.logoMarquee}s linear infinite ${paused || away ? 'paused' : 'running'}`,
          willChange: 'transform',
        }}
      >
        {track.map((logo, i) => (
          <div
            key={i}
            className="flex shrink-0 items-center px-5 md:px-10"
          >
            <img
              src={logo.src}
              // The second set only closes the loop: named once, not twice.
              alt={i < logos.length ? logo.alt : ''}
              className={logo.themed ? 'client-logo' : undefined}
              style={{
                height: `calc(${logo.h}px * var(--logo))`,
                width: 'auto',
                display: 'block',
                // .client-logo (globals.css) already swaps black/white with
                // [data-theme] — only the non-themed legacy entries still
                // need the hardcoded always-white filter.
                filter: logo.themed ? undefined : logo.noFilter ? 'none' : 'brightness(0) invert(1)',
              }}
            />
          </div>
        ))}
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-gutter bg-gradient-to-r from-bg to-transparent" />
      {/* Nothing to pause under reduced motion: the strip never moves. */}
      <div className="absolute inset-y-0 right-0 flex items-center bg-gradient-to-l from-bg from-60% to-transparent pl-14 pr-gutter motion-reduce:hidden">
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? 'Play client logos' : 'Pause client logos'}
          className="flex h-11 w-11 items-center justify-center border border-line-strong text-fg/80 transition-colors duration-300 hover:text-fg"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
            <path d={paused ? 'M2.5 1v10l8-5z' : 'M2 1h2.5v10H2zM7.5 1H10v10H7.5z'} />
          </svg>
        </button>
      </div>

      <style>{`
        @keyframes marquee-scroll {
          0%   { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .clients-marquee-track { animation: none !important; }
        }
      `}</style>
    </section>
  )
}
