'use client'

import { useCallback, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import BriefToggle from '@/components/plate/BriefToggle'
import PlateOverlay from '@/components/plate/PlateOverlay'
import { useFullPlate } from '@/hooks/useFullPlate'
import { useScrollProgress } from '@/hooks/useScrollProgress'
import type { Plate } from '@/lib/plates'
import type { Scene } from '@/lib/scenes'

const ease = (t: number) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3
const SIZES = 'max(100vw, 150svh)'
const SIZES_TALL = '100vw'

/**
 * A plate built from its own parts. The stage pins and the floor plate drifts
 * a few percent while each cut-out layer slides in vertically and fades up in
 * turn (car, then detail, then front plane), so the photograph assembles under
 * the reader's hand. Layers share one 3:2 frame: it covers the screen on
 * desktop and is shown whole, edge to edge, on a phone. Reduced motion (or no
 * JS) gets the finished frame.
 */
export default function LayerScene({ plate, scene, id }: { plate: Plate; scene: Scene; id?: string }) {
  const sectionRef = useRef<HTMLElement>(null)
  const mediaRef = useRef<HTMLDivElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const floorRef = useRef<HTMLDivElement>(null)
  const layerRefs = useRef<(HTMLDivElement | null)[]>([])
  const shadowRef = useRef<HTMLDivElement>(null)
  const move = useCallback(
    (p: number) => {
      const box = boxRef.current
      if (scene.tall && box) {
        // Portrait frame: pan it through the screen (stops at 60% so the seat and nose both stay in view); if it is shorter, centre it.
        const over = box.offsetHeight - (box.parentElement?.clientHeight ?? 0)
        box.style.transform = `translate3d(0, ${over > 0 ? -p * over * 0.6 : -over / 2}px, 0)`
      } else if (floorRef.current) floorRef.current.style.transform = `translate3d(0, ${(0.5 - p) * 4}%, 0)`
      scene.layers.forEach((l, i) => {
        const el = layerRefs.current[i]
        if (!el) return
        const e = ease((p - l.at) / l.dur)
        // Opaque almost at once: a slow cross-fade shows the layers below through the part.
        el.style.opacity = String(Math.min(1, Math.max(0, ((p - l.at) / l.dur) * 6)))
        el.style.transform = `translate3d(0, ${l.y * (1 - e)}%, 0)`
      })
      if (shadowRef.current) shadowRef.current.style.opacity = String(ease((p - 0.04) / 0.38))
    },
    [scene.layers, scene.tall],
  )
  useScrollProgress(sectionRef, move, 'pin')
  useFullPlate(sectionRef, mediaRef)

  return (
    <section ref={sectionRef} id={id} data-plate data-credit={plate.credit} className="plate-pin plate-scene">
      <div className="plate-pin__stage">
        <div ref={mediaRef} className={`plate-full__media plate-scene__media${scene.tall ? ' plate-scene__media--tall' : ''}`}>
          <div ref={boxRef} className={`plate-scene__box${scene.tall ? ' plate-scene__box--tall' : ''}`}>
            <div ref={floorRef} className="plate-layer" style={{ inset: '-3% 0' }}>
              <Image src={scene.floor} alt={plate.alt} fill quality={90} sizes={scene.tall ? SIZES_TALL : SIZES} className="object-cover" />
            </div>
            {scene.shadow && (
              <div
                ref={shadowRef}
                aria-hidden="true"
                className="plate-layer"
                style={{
                  left: '20%',
                  width: '66%',
                  top: '74%',
                  height: '12%',
                  background: 'radial-gradient(closest-side, rgb(30 22 12 / 0.45), transparent)',
                }}
              />
            )}
            {scene.layers.map((l, i) => (
              <div key={l.src} ref={(el) => { layerRefs.current[i] = el }} data-layer className="plate-layer inset-0">
                <Image src={l.src} alt="" fill quality={90} sizes={scene.tall ? SIZES_TALL : SIZES} className="object-fill" />
              </div>
            ))}
          </div>
        </div>
        <Link
          href={plate.href}
          className="absolute inset-0"
          aria-label={`${plate.title} ${plate.subtitle ?? ''}, view series`.trim()}
        />
        <PlateOverlay wide>
          <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
            <h2 className="font-serif text-display-sm text-fg" style={{ fontWeight: 400 }}>
              {plate.title}
            </h2>
            <p className="font-sans text-label-sm uppercase text-muted">{plate.subtitle ?? plate.category}</p>
            <p className="pointer-events-auto flex items-baseline gap-x-6 font-sans text-label-sm uppercase text-fg">
              <Link href={plate.href} className="link-underline">
                View series
              </Link>
              <BriefToggle slug={plate.slug} name={plate.credit} />
            </p>
          </div>
        </PlateOverlay>
      </div>
    </section>
  )
}
