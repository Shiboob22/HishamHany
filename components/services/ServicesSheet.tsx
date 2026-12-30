'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'
import { gsap } from 'gsap'
import type { GalleryImage } from '@/lib/galleries'
import type { Service } from '@/lib/services'
import { sheetLayout } from '@/lib/contact-sheet'
import { getLenis } from '@/lib/lenis'
import { DUR, MOTION, MQ, STAGGER, gsapEase, registerMotion } from '@/lib/motion'

export type SheetFrame = Pick<Service, 'slug' | 'num' | 'title'> & { image: GalleryImage }

/**
 * The services contact sheet: one photo per production, each a link to its
 * section. On wide screens (MQ.sheet) the row holds still while the scroll
 * opens the photos one by one; on phones each opens as it scrolls in. The CSS
 * lays out the finished, uncropped row, so it stands without JS or motion.
 */
export default function ServicesSheet({ frames }: { frames: SheetFrame[] }) {
  const rootRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    registerMotion()
    const row = root.querySelector<HTMLElement>('.productions-row')!
    const items = Array.from(root.querySelectorAll<HTMLElement>('.productions-item'))

    const mm = gsap.matchMedia()
    mm.add({ immersive: MQ.immersive, sheet: MQ.sheet }, (ctx) => {
      const { immersive, sheet } = ctx.conditions!
      if (!immersive) return

      if (!sheet) {
        const { inset, scale } = MOTION.progressive
        root.querySelectorAll<HTMLElement>('.productions-photo').forEach((photo) => {
          const scrollTrigger = { trigger: photo, start: 'top 95%', end: 'top 45%', scrub: MOTION.horizontal.scrub }
          gsap.fromTo(photo,
            { clipPath: `inset(${inset * 2}% ${inset * 2}%)` },
            { clipPath: 'inset(0% 0%)', ease: 'none', scrollTrigger })
          gsap.fromTo(photo.firstElementChild, { scale: scale + 0.1 }, { scale: 1, ease: 'none', scrollTrigger })
        })
        return
      }

      const state = { p: 0 }
      const draw = () => {
        const gap = parseFloat(getComputedStyle(row).columnGap)
        const windows = sheetLayout(state.p, items.map((el) => el.offsetWidth), row.clientWidth, gap)
        windows.forEach(({ x, v, open }, i) => {
          const { style } = items[i]
          style.setProperty('--x', `${x}px`)
          style.setProperty('--v', `${v}px`)
          style.setProperty('--open', `${open}`)
        })
      }
      gsap.to(state, {
        p: 1,
        ease: 'none',
        onUpdate: draw,
        scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: MOTION.horizontal.scrub, onRefresh: draw },
      })
      // On load the strips rise into the row, left to right.
      gsap.from(root.querySelectorAll('.productions-photo'), {
        clipPath: 'inset(100% 0% 0% 0%)', duration: DUR.cinematic, ease: gsapEase(), stagger: STAGGER.images,
      })
      return () => items.forEach((el) => ['--x', '--v', '--open'].forEach((v) => el.style.removeProperty(v)))
    })
    return () => mm.revert()
  }, [])

  // Tabbing to a narrowed photo scrolls to the point where it is open.
  const openOnFocus = (e: React.FocusEvent<HTMLAnchorElement>, i: number) => {
    const root = rootRef.current
    if (!root || !window.matchMedia(MQ.sheet).matches || !e.currentTarget.matches(':focus-visible')) return
    const top = root.getBoundingClientRect().top + window.scrollY
    const y = top + ((i + 0.85) / frames.length) * (root.offsetHeight - window.innerHeight)
    const lenis = getLenis()
    // Immediate: a glide still running at the next Tab would carry the page away from it.
    if (lenis) lenis.scrollTo(y, { immediate: true })
    else window.scrollTo(0, y)
  }

  return (
    <section ref={rootRef} aria-label="Productions" className="productions px-gutter">
      <div className="productions-stage">
        <div className="productions-box">
          <ul className="productions-row">
            {frames.map(({ slug, num, title, image }, i) => (
              <li key={slug} className="productions-item" style={{ '--r': image.w / image.h, '--i': i } as React.CSSProperties}>
                <a href={`#${slug}`} data-cursor="View" className="productions-link block" onFocus={(e) => openOnFocus(e, i)}>
                  <span className="productions-photo block overflow-hidden bg-fg/5">
                    {/* Decorative: the link is named by its caption. */}
                    <Image
                      src={image.src}
                      alt=""
                      width={image.w}
                      height={image.h}
                      priority={i === 0}
                      sizes="(min-width: 1024px) 72vw, 100vw"
                      className="productions-img block h-auto w-full"
                    />
                  </span>
                  <span className="productions-caption flex items-baseline gap-x-3 font-sans text-label-sm uppercase text-fg">
                    <span className="text-muted">{num}</span>
                    <span className="productions-name">{title}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
