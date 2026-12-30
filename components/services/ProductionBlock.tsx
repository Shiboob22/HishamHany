'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { gsap } from 'gsap'
import type { GalleryImage } from '@/lib/galleries'
import type { Service } from '@/lib/services'
import { getProject } from '@/lib/projects'
import { useProgressiveImage } from '@/hooks/useProgressiveImage'
import { useScrollReveal } from '@/hooks/useScrollReveal'
import { MOTION, MQ, registerMotion } from '@/lib/motion'

/**
 * One production, presented as an engagement rather than a package: sticky
 * media column from a real case study, numbered title, ideal client,
 * deliverables, and inquiry-led investment. Media alternates sides. The photo
 * opens and develops from grey into colour as it scrolls in.
 */
export default function ProductionBlock({ service, image, flip }: { service: Service; image?: GalleryImage; flip: boolean }) {
  const revealRef = useScrollReveal<HTMLDivElement>({ distance: 0 }) // plain fade: the photo carries the motion
  const frameRef = useProgressiveImage<HTMLDivElement>()
  const imgRef = useRef<HTMLImageElement>(null)
  const cover = getProject(service.coverProject)

  useEffect(() => {
    const img = imgRef.current
    if (!img) return
    registerMotion()
    const mm = gsap.matchMedia()
    mm.add(MQ.immersive, () => {
      gsap.fromTo(img, { filter: 'grayscale(1)' }, {
        filter: 'grayscale(0)',
        ease: 'none',
        scrollTrigger: { trigger: img, start: 'top 70%', end: 'top 25%', scrub: MOTION.horizontal.scrub },
      })
    })
    return () => mm.revert()
  }, [])

  return (
    <article id={service.slug} className="scroll-mt-14 border-t border-line">
      <div
        className={`grid md:grid-cols-12 gap-x-8 gap-y-7 px-6 md:px-12 py-stack-lg items-start`}
      >
        {/* Media column — sticky against the copy */}
        <div className={`production-item md:col-span-5 md:sticky md:top-28 ${flip ? 'md:order-2 md:col-start-8' : ''}`}>
          {cover && image && (
            <Link href={`/work/${cover.slug}`} data-cursor="View Case" className="group block">
              <div ref={frameRef} className="relative overflow-hidden bg-fg/5">
                <Image
                  ref={imgRef}
                  src={image.src}
                  alt={`${service.title} — from the ${cover.title} case study`}
                  // Real dimensions hold the space, so a link to a section below lands on it.
                  width={image.w}
                  height={image.h}
                  sizes="(max-width: 768px) 100vw, 40vw"
                  quality={90}
                  className="block w-full h-auto group-hover:scale-[1.03] transition-transform duration-swift ease-premium"
                />
              </div>
              <p className="eyebrow mt-4 group-hover:text-muted transition-colors duration-300">
                From the case study — {cover.title}
                {cover.subtitle ? ` · ${cover.subtitle}` : ''} →
              </p>
            </Link>
          )}
        </div>

        {/* Copy column */}
        <div ref={revealRef} className={`md:col-span-6 ${flip ? 'md:order-1' : 'md:col-start-7'}`}>
          <div className="production-item">
            <p className="eyebrow">
              {service.num} — {service.eyebrow}
            </p>
            <h2 className="font-serif text-display-sm text-fg mt-4" style={{ fontWeight: 300 }}>
              {service.title}
            </h2>
            <p className="font-sans text-body text-fg/80 mt-6 max-w-measure">{service.description}</p>
          </div>

          <div className="production-item mt-7 md:mt-10">
            <p className="eyebrow mb-3">Ideal for</p>
            <p className="font-sans text-body-sm text-fg/75 max-w-measure">{service.idealFor}</p>
          </div>

          <div className="production-item mt-7 md:mt-10">
            <p className="eyebrow mb-4">Deliverables</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
              {service.deliverables.map((d) => (
                <li key={d} className="font-sans text-body-sm text-fg/75 border-t border-line pt-3">
                  {d}
                </li>
              ))}
            </ul>
          </div>

          <div className="production-item mt-7 md:mt-10 flex flex-wrap items-baseline justify-between gap-6 border-t border-line pt-6">
            <p className="font-sans text-label-sm uppercase text-muted">
              {service.priceFrom ? `Investment starts from ${service.priceFrom}` : 'Investment — on request'}
            </p>
            <Link
              href={`/contact?project=${encodeURIComponent(service.title)}`}
              data-cursor="Inquire"
              className="magnetic-btn link-underline font-sans text-label-sm uppercase text-accent hover:text-fg transition-colors duration-300"
            >
              Request a proposal →
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
