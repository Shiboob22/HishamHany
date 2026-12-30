'use client'

import { useEffect, useRef, type CSSProperties, type MouseEvent } from 'react'
import Image from 'next/image'
import { gsap } from 'gsap'
import type { GalleryImage } from '@/lib/galleries'
import type { Scene, SceneKind } from '@/lib/scenes'
import { fillSizes } from '@/lib/utils'
import { CHAPTER, MQ, SCENE, registerMotion } from '@/lib/motion'

/**
 * Each scene as one timeline, in screens of scroll: 0 is the stage's top edge
 * entering, 1 is the stage filling the screen, 1 + hold is its release.
 */
const build: Record<SceneKind, (stage: HTMLElement, tl: gsap.core.Timeline, hold: number, scene: Scene) => void> = {
  // The lit gap in the shade crosses the photos as they rise, and the lights are
  // up before the first one (the top row on a phone) is centred on the screen.
  beam(stage, tl, hold) {
    const shade = stage.querySelector('.scene-shade')
    tl.fromTo(shade, { xPercent: -24, opacity: 1 }, { xPercent: 16, duration: 0.55 }, 0.05)
      .to(shade, { opacity: 0, duration: 0.25 }, 0.35)
      .fromTo(stage.querySelectorAll('img'), { scale: 1.12 }, { scale: 1, duration: 1 + hold * 0.8 }, 0)
  },

  // Row by row the slices sit in each other's photos, then slide home. When
  // only one photo fits the screen, the rows go on to the next photos.
  strips(stage, tl, hold) {
    const photos = Array.from(stage.querySelectorAll<HTMLElement>('.scene-frame'))
    const n = photos.length
    const shown = Math.round(stage.offsetWidth / photos[0].offsetWidth)
    const steps = 1 + n - shown
    const step = (0.4 + hold * 0.8) / steps
    for (let row = 0; row < SCENE.slices; row += 1) {
      photos.forEach((photo, i) => {
        const slice = photo.children[row]
        const at = 0.6 + (row / SCENE.slices) * step * 0.45
        tl.fromTo(slice, { xPercent: (((i + row + 1) % n) - i) * 100 }, { xPercent: 0, duration: step * 0.5, ease: 'power2.inOut' }, at)
        for (let k = 1; k < steps; k += 1) {
          tl.to(slice, { xPercent: -100 * k, duration: step * 0.5, ease: 'power2.inOut' }, at + k * step)
        }
      })
    }
  },

  // Each photo flips up over its top edge to show the one beneath.
  burst(stage, tl, hold) {
    const pages = Array.from(stage.querySelectorAll('.scene-frame'))
    const step = (hold * 0.92) / (pages.length - 1)
    pages.slice(0, -1).forEach((page, i) => {
      const at = 1.02 + i * step
      tl.fromTo(page, { rotationX: 0, autoAlpha: 1 }, { rotationX: 105, duration: step * 0.7, ease: 'power1.in' }, at)
        .set(page, { autoAlpha: 0 }, at + step * 0.7)
        .fromTo(pages[i + 1].firstElementChild, { scale: 1.1 }, { scale: 1, duration: step * 0.8 }, at)
    })
  },

  // CSS turns --run into the strip's travel, so it needs no measuring here.
  film(stage, tl, hold) {
    tl.fromTo(stage.querySelector('.scene-frames'), { '--run': 0 }, { '--run': 1, duration: 0.7 + hold * 0.95 }, 0.3)
  },

  // The next photo opens at the point the camera is heading for.
  push(stage, tl, hold, { through = [], opening = '' }) {
    const photos = Array.from(stage.querySelectorAll('.scene-frame'))
    const step = (hold * 0.9) / (photos.length - 1)
    through.slice(0, -1).forEach(([x, y], i) => {
      const at = 1 + i * step
      tl.to(photos[i].firstElementChild, { scale: 2.6, transformOrigin: `${x}% ${y}%`, duration: step * 0.85, ease: 'power1.in' }, at)
        .fromTo(photos[i + 1],
          { clipPath: `inset(${y}% ${100 - x}% ${100 - y}% ${x}% round ${opening})` },
          { clipPath: 'inset(0% 0% 0% 0% round 0% 0% 0% 0%)', duration: step * 0.85, ease: 'power2.in' }, at)
        .fromTo(photos[i + 1].firstElementChild, { scale: 1.35 }, { scale: 1, duration: step * 0.85 }, at)
    })
  },
}

/**
 * The scroll scene that opens a project's gallery. A CSS-sticky stage (no pin)
 * holds while one timeline follows the scroll. The markup is a plain grid of
 * the whole photos without JS or motion; .scene in globals.css stages it.
 */
export default function CaseScene({ scene, images, total, title, onOpen }: {
  scene: Scene
  images: GalleryImage[]
  /** Photos in the whole gallery, for the button's label. */
  total: number
  title: string
  onOpen: (index: number) => void
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const { kind } = scene

  useEffect(() => {
    const root = rootRef.current
    const stage = root?.querySelector<HTMLElement>('.scene-stage')
    if (!root || !stage) return
    registerMotion()

    const mm = gsap.matchMedia()
    mm.add({ immersive: MQ.immersive, pointer: MQ.pointer, wide: '(min-aspect-ratio: 1/1)' }, (ctx) => {
      if (!ctx.conditions!.immersive) return
      const hold = SCENE.hold[kind] / 100
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
      build[kind](stage, tl, hold, scene)
      tl.set({}, {}, 1 + hold) // pad so progress maps 1:1 onto the scroll

      // Live geometry, as in useChapterScroll: the colour study above mounts
      // late and moves the page, which cached trigger positions would miss.
      const progress = () =>
        gsap.utils.clamp(0, 1, (stage.offsetHeight - root.getBoundingClientRect().top) / (root.offsetHeight || 1))
      // Touch scroll is native: smoothing would trail the finger.
      const drive = ctx.conditions!.pointer
        ? gsap.quickTo(tl, 'progress', { duration: CHAPTER.scrub, ease: 'power2.out' })
        : (p: number) => { tl.progress(p) }
      tl.progress(progress())

      let raf = 0
      const update = () => { raf = 0; drive(progress()) }
      const schedule = () => { if (!raf) raf = requestAnimationFrame(update) }
      window.addEventListener('scroll', schedule, { passive: true })
      window.addEventListener('resize', schedule, { passive: true })
      return () => {
        cancelAnimationFrame(raf)
        window.removeEventListener('scroll', schedule)
        window.removeEventListener('resize', schedule)
      }
    })
    return () => mm.revert()
  }, [kind, scene])

  // One button over the whole stage: its photos move and cover each other, so
  // the pointer decides which one opens. The keyboard opens the first.
  const open = (e: MouseEvent) => {
    const under = document.elementsFromPoint(e.clientX, e.clientY).map((el) => el.closest<HTMLElement>('.scene-frame'))
    onOpen(Number(under.find(Boolean)?.dataset.index ?? 0))
  }

  const fills = kind === 'burst' || kind === 'push' || images.length === 1

  return (
    <div
      ref={rootRef}
      className={`scene scene-${kind} bg-ebony`}
      style={{ '--hold': `${SCENE.hold[kind]}lvh` } as CSSProperties}
    >
      <div className="scene-stage relative">
        <div className="scene-frames">
          {images.map((img, i) => (
            <div
              key={img.src}
              data-index={i}
              className="scene-frame"
              style={{ '--ratio': img.w / img.h, zIndex: kind === 'burst' ? images.length - i : undefined } as CSSProperties}
            >
              {Array.from({ length: kind === 'strips' ? SCENE.slices : 1 }, (_, slice) => (
                <Image
                  key={slice}
                  src={img.src}
                  alt={slice ? '' : `${title} — frame ${i + 1}`}
                  aria-hidden={slice ? true : undefined}
                  width={img.w}
                  height={img.h}
                  sizes={fills ? fillSizes(img.w, img.h) : `${Math.round((100 * img.w) / img.h)}vh`}
                  quality={90}
                  className="block h-auto w-full"
                  style={{
                    '--slice': slice,
                    objectPosition: scene.through?.[i]?.map((v) => `${v}%`).join(' '),
                  } as CSSProperties}
                />
              ))}
            </div>
          ))}
        </div>
        {kind === 'beam' && <div className="scene-shade" aria-hidden="true" />}
        <button
          type="button"
          onClick={open}
          aria-label={`Open image 1 of ${total} — ${title}`}
          data-cursor="Expand"
          className="absolute inset-0 z-10 cursor-zoom-in focus-visible:outline-offset-[-6px]"
        />
      </div>
    </div>
  )
}
