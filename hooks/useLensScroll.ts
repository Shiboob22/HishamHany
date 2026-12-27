'use client'

import { useEffect } from 'react'
import type { RefObject } from 'react'
import { gsap } from 'gsap'
import { LENS, MOBILE, MQ } from '@/lib/motion'
import { beat, irisClip } from '@/lib/lens'
import { getLenis } from '@/lib/lenis'
import type { LensScene } from '@/lib/lens-scene'
import { acquireWebGLContext, releaseWebGLContext } from '@/lib/webgl-budget'

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

/** Phones that say they are short on memory or data keep the CSS iris. */
function isLowPower() {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  return (nav.deviceMemory ?? 8) < 4 || !!nav.connection?.saveData
}

/**
 * Drives the lens stage (MQ.lens). Two renderers share one timeline:
 *
 *  • CSS: a still of the lens, with About clipped to the iris above it. It is
 *    the starting state, and stays wherever WebGL is missing, slow or lost.
 *  • WebGL: takes over once its shaders are compiled, and only while neither
 *    version is on screen (quote or hold), so the swap is never seen.
 *
 * Progress comes from the wrapper's live rect, as in useChapterScroll. Nothing
 * is drawn unless progress moves.
 */
function setupLens(wrap: HTMLElement) {
  const find = (selector: string) => wrap.querySelector<HTMLElement>(selector)!
  const stage = find('.lens-stage')
  const quote = find('.lens-quote')
  const optics = find('.lens-optics')
  const still = find('.lens-still')
  const about = find('.lens-about')
  const portrait = find('.lens-target')

  const state = { p: 0 }
  let disposed = false
  let scene: LensScene | null = null
  let canvas: HTMLCanvasElement | null = null
  let mode: 'css' | 'gl' = 'css'

  const render = () => {
    const { p } = state
    const open = p >= LENS.dolly[1]
    if (scene && mode === 'css' && (p <= LENS.turn[0] || open)) {
      mode = 'gl'
      wrap.dataset.lens = 'gl'
      still.style.opacity = ''
      still.style.transform = ''
    }

    const box = stage.getBoundingClientRect()
    const target = portrait.getBoundingClientRect()
    const x = target.left + target.width / 2 - box.left
    const y = target.top + target.height / 2 - box.top

    quote.style.opacity = String(1 - beat(p, LENS.quoteOut))
    optics.style.visibility = open ? 'hidden' : 'visible'
    // The lens comes up out of the dark as the line leaves.
    const lit = String(beat(p, LENS.reveal))
    if (mode === 'gl' && scene) {
      if (canvas) canvas.style.opacity = lit
      about.style.clipPath = p > LENS.iris[0] ? 'none' : 'circle(0)'
      if (!open && p > LENS.reveal[0]) scene.draw(p, x - box.width / 2, y - box.height / 2)
      return
    }
    const turned = beat(p, LENS.turn)
    const travel = beat(p, LENS.dolly) ** 2
    const size = still.offsetWidth
    // The iris only has to reach the farthest corner; the still grows with it.
    const reach = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y))
    const unit = size * LENS_STILL_UNIT
    const zoom = 1 + travel * Math.max(0, (reach * 1.1) / unit - 1)
    const cx = box.width / 2 + (x - box.width / 2) * turned
    const cy = box.height / 2 + (y - box.height / 2) * turned
    still.style.opacity = lit
    still.style.transform = `translate(${cx - size / 2}px, ${cy - size / 2}px) scale(${zoom * (0.86 + 0.14 * turned)})`
    about.style.clipPath = open ? 'none' : irisClip(beat(p, LENS.iris), x, y, unit * zoom)
  }

  // Touch scroll is native, so smoothing would trail the finger.
  const drive = window.matchMedia(MQ.pointer).matches
    ? gsap.quickTo(state, 'p', { duration: LENS.scrub, ease: 'power2.out', onUpdate: render })
    : (p: number) => { state.p = p; render() }
  const progress = () => {
    const travel = wrap.offsetHeight - stage.offsetHeight
    return travel > 0 ? clamp01(-wrap.getBoundingClientRect().top / travel) : 0
  }

  let raf = 0
  const update = () => { raf = 0; drive(progress()) }
  const schedule = () => { if (!raf) raf = requestAnimationFrame(update) }
  const onResize = () => {
    if (scene) sizeScene(scene)
    render()
    schedule()
  }
  const sizeScene = (s: LensScene) => {
    const phone = window.innerWidth <= MOBILE.maxWidth
    s.resize(stage.offsetWidth, stage.offsetHeight, Math.min(window.devicePixelRatio, phone ? LENS.dprPhone : LENS.dpr))
  }

  const dropScene = () => {
    if (!canvas) return
    scene?.dispose()
    scene = null
    canvas.remove()
    canvas = null
    releaseWebGLContext()
    mode = 'css'
    delete wrap.dataset.lens
  }
  const loadScene = async () => {
    if (isLowPower() || !acquireWebGLContext()) return
    canvas = document.createElement('canvas')
    canvas.className = 'lens-canvas'
    // The CSS iris picks up from wherever the reader is.
    canvas.addEventListener('webglcontextlost', () => { dropScene(); if (!disposed) render() })
    optics.append(canvas)
    let next: LensScene | null = null
    try {
      const { createLensScene } = await import('@/lib/lens-scene')
      if (disposed || !canvas) return
      next = createLensScene(canvas)
      sizeScene(next)
      await next.ready()
      if (disposed || !canvas) { next.dispose(); return }
      scene = next
      render()
    } catch {
      next?.dispose()
      if (!disposed) dropScene()
    }
  }

  // Scroll work only near the stage; three.js loads two screens ahead of it.
  let listening = false
  const near = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting === listening) return
    listening = entry.isIntersecting
    if (listening) window.addEventListener('scroll', schedule, { passive: true })
    else window.removeEventListener('scroll', schedule)
    schedule() // settle at 0 or 1 after a jump past the stage
  }, { rootMargin: '100% 0px' })
  const approach = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    approach.disconnect()
    void loadScene()
  }, { rootMargin: '200% 0px' })
  near.observe(wrap)
  approach.observe(wrap)

  // The About link is covered until the iris opens: focusing it goes there.
  const onFocus = () => {
    if (progress() >= LENS.dolly[1]) return
    const travel = wrap.offsetHeight - stage.offsetHeight
    const top = window.scrollY + wrap.getBoundingClientRect().top + travel * 0.98
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(top, { immediate: true })
    else window.scrollTo(0, top)
  }
  about.addEventListener('focusin', onFocus)
  const resize = new ResizeObserver(onResize)
  resize.observe(stage)
  state.p = progress()
  render()

  return () => {
    disposed = true
    near.disconnect()
    approach.disconnect()
    resize.disconnect()
    cancelAnimationFrame(raf)
    gsap.killTweensOf(state)
    window.removeEventListener('scroll', schedule)
    about.removeEventListener('focusin', onFocus)
    dropScene()
    for (const el of [quote, optics, still, about]) el.removeAttribute('style')
  }
}

/** Lens units (open aperture = 1) per width of public/images/lens/front.webp. */
const LENS_STILL_UNIT = 0.242

export function useLensScroll(ref: RefObject<HTMLElement>) {
  useEffect(() => {
    const wrap = ref.current
    if (!wrap) return
    const mm = gsap.matchMedia()
    mm.add(MQ.lens, () => setupLens(wrap))
    return () => mm.revert()
  }, [ref])
}
