'use client'

import { useCallback, useRef } from 'react'
import Image from 'next/image'
import { useScrollProgress } from '@/hooks/useScrollProgress'

/**
 * Back to front. Every file is the same 3000x1998 canvas (scripts/build-hero-layers.mjs),
 * so identical boxes keep them registered. `travel` is the px a layer has risen once the
 * hero has scrolled past; at the top of the page all four sit at 0, the exact photograph.
 */
const LAYERS = [
  { name: 'dome-bg', z: 0, travel: 0, quality: 90 },
  { name: 'muqarnas-mid', z: 10, travel: 12, quality: 90 },
  { name: 'chandelier-hero', z: 20, travel: 28, quality: 85 },
  { name: 'frieze-fg', z: 30, travel: 42, quality: 90 },
]

/** Full-bleed dome in four planes, vertical travel only. `children` (the copy) hang between chandelier and frieze. */
export default function HeroDomeParallax({ alt, children }: { alt: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const move = useCallback((p: number) => ref.current?.style.setProperty('--p', p.toFixed(4)), [])
  useScrollProgress(ref, move, 'flow')

  return (
    <div ref={ref} className="dome-hero">
      <div className="dome-hero__stage">
        {LAYERS.map((l) => (
          <Image
            key={l.name}
            src={`/images/hero/new-capital/${l.name}.webp`}
            alt={l.z === 0 ? alt : ''}
            fill
            priority
            quality={l.quality}
            sizes="max(100vw, 160vh)"
            className="dome-hero__layer"
            style={{ zIndex: l.z, '--y': `calc(var(--p, 0) * ${-l.travel}px)` } as React.CSSProperties}
          />
        ))}
      </div>
      <div aria-hidden="true" className="dome-hero__scrim" />
      <div className="dome-hero__copy plate-over">{children}</div>
    </div>
  )
}
