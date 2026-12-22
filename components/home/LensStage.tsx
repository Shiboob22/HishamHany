'use client'

import { useRef } from 'react'
import Image from 'next/image'
import Statement from '@/components/Statement'
import AboutTeaser from '@/components/home/AboutTeaser'
import { useLensScroll } from '@/hooks/useLensScroll'

/**
 * The page's peak: a line on black, a lens that turns to face the reader, and
 * an iris that opens onto the photographer. About is always real markup: with
 * reduced motion, without JS or on a short viewport it simply follows the lens
 * still in normal flow (layout in globals.css, .lens).
 */
export default function LensStage() {
  const ref = useRef<HTMLDivElement>(null)
  useLensScroll(ref)

  return (
    <div id="statement-section" ref={ref} className="lens z-20">
      <div className="lens-stage">
        <Statement />
        <div className="lens-optics" aria-hidden="true">
          {/* Face-on for the CSS iris; turned for the static page. CSS shows one,
              and a hidden lazy image is never fetched. */}
          <Image src="/images/lens/front.webp" alt="" width={1000} height={1000} sizes="(max-width: 768px) 100vw, 60vw" className="lens-still" />
          <Image src="/images/lens/turned.webp" alt="" width={1000} height={1000} sizes="(max-width: 768px) 80vw, 34rem" className="lens-portrait" />
        </div>
        <AboutTeaser />
      </div>
      {/* Where About takes over the screen: the header and the progress readout watch it. */}
      <div id="about-section" className="lens-mark" aria-hidden="true" />
    </div>
  )
}
