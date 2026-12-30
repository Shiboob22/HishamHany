'use client'

import type { ReactNode } from 'react'
import Image from 'next/image'
import { HERO_DEPTH } from '@/lib/motion'
import { markHeroSettled } from '@/lib/preload'

export const HERO_IMAGE = {
  src: '/hero/new-capital/dome-bg.jpg',
  alt: 'Looking up into the New Capital mosque dome: a star-shaped chandelier hangs beneath a carved muqarnas ring and calligraphic friezes',
}

/**
 * The photograph unstacked into four registered cut-outs, far to near. Never
 * cropped or scaled per layer: all share one box at (0, 0), so the mid / fg
 * seam stays aligned at every viewport.
 */
const LAYERS = [
  { depth: 'bg', z: 'z-0', src: HERO_IMAGE.src },
  { depth: 'mid', z: 'z-10', src: '/hero/new-capital/muqarnas-mid.png' },
  { depth: 'hero', z: 'z-20', src: '/hero/new-capital/chandelier-hero.png' },
  { depth: 'fg', z: 'z-30', src: '/hero/new-capital/frieze-fg.png' },
] as const

/** The intro opens once every layer is decoded, not just the backplate: a cut-out still
 *  decoding when the curtain parts paints as bare ink under the already-visible title. */
let pending: number = LAYERS.length
function layerReady(e: { currentTarget: HTMLImageElement }) {
  const done = () => { if (--pending === 0) markHeroSettled() }
  e.currentTarget.decode().then(done, done)
}

/** Every layer overhangs the stage so depth travel never shows an edge. */
const BLEED = { top: -HERO_DEPTH.bleed, bottom: -HERO_DEPTH.bleed }

function layer(l: (typeof LAYERS)[number]) {
  const bg = l.depth === 'bg'
  return (
    <div key={l.depth} data-depth={l.depth} className={`hero-layer absolute inset-0 ${l.z}`}>
      <Image
        src={l.src}
        alt={bg ? HERO_IMAGE.alt : ''}
        aria-hidden={bg ? undefined : true}
        fill
        priority
        // Taller-than-3:2 screens crop by height, so the photo renders ~1.5× the viewport height wide.
        // Phones ask for half of that: four layers at 3x density cost megabytes, and the file
        // still carries ~1.4 pixels per point.
        sizes="(max-width: 768px) and (max-aspect-ratio: 3/2) 75vh, (max-aspect-ratio: 3/2) 160vh, 100vw"
        quality={90}
        // sync: the compositor may not skip these on a re-raster (Chrome's deferred image decode
        // would paint the layer as bare ink for a frame or two mid-scroll).
        decoding="sync"
        className="object-cover object-center"
        onLoad={layerReady}
        onError={layerReady}
      />
    </div>
  )
}

/**
 * The hero's media stage. Layers travel on the chapter journey's hero-exit
 * timeline (useChapterScroll reads `data-depth`). `children` — the display
 * copy — sit at z-25, above the chandelier and below the framing frieze (in
 * front of it on short windows: globals.css, .hero-copy). The two groups share
 * every transform, so they stay registered.
 */
export default function HeroDomeParallax({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="hero-media absolute inset-0 z-20 will-change-transform">
        <div className="scene-drift absolute inset-0">
          <div className="hero-recede absolute inset-x-0" style={BLEED}>
            {LAYERS.slice(0, 3).map(layer)}
            {/* Static legibility scrim, localized to the copy block (upper left): over the chandelier, under the framing — the frieze is never dimmed. */}
            <div
              aria-hidden="true"
              className="absolute inset-0 z-20"
              style={{
                background:
                  'radial-gradient(ellipse 85% 55% at 0% 32%, rgb(var(--ink-rgb) / 0.8) 0%, rgb(var(--ink-rgb) / 0.5) 45%, rgb(var(--ink-rgb) / 0) 80%)',
              }}
            />
          </div>
        </div>
      </div>
      {/* The header's own shade: fixed to the stage, so the drifting photo never slides out from under it. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 z-20 h-40 bg-gradient-to-b from-ink/80 via-ink/55 to-transparent pointer-events-none"
      />
      {children}
      <div className="hero-media absolute inset-0 z-30 pointer-events-none will-change-transform">
        <div className="scene-drift absolute inset-0">
          <div className="hero-recede absolute inset-x-0" style={BLEED}>{LAYERS.slice(3).map(layer)}</div>
        </div>
      </div>
    </>
  )
}
