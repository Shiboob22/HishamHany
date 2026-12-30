'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useTilt } from '@/hooks/useTilt'

/**
 * Condensed About for the home narrative — portrait, a two-line position
 * statement, and the invitation deeper. The full story lives at /about.
 * The lens opens on it (LensStage), so it carries no entrance of its own.
 */
export default function AboutTeaser() {
  const portraitTilt = useTilt<HTMLDivElement>({ rotX: 3, rotY: 3, leave: 0.7 })

  return (
    <section id="about" className="lens-about section-pad">
      <div className="grid w-full md:grid-cols-12 gap-stack items-center">
        <div className="lens-target md:col-span-4 md:col-start-2" style={{ perspective: '1100px' }}>
          <div ref={portraitTilt} style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}>
            <div className="relative overflow-hidden bg-fg/5">
              <Image
                src="/images/hisham-portrait-v4.jpg"
                alt="Hisham Hany, photographer"
                width={0}
                height={0}
                sizes="(max-width: 768px) 100vw, 33vw"
                quality={90}
                className="block w-full h-auto"
              />
            </div>
          </div>
        </div>

        <div className="md:col-span-5 md:col-start-7">
          <p className="eyebrow mb-5">
            The Photographer
          </p>
          <h2 className="font-serif text-display-sm text-fg" style={{ fontWeight: 300 }}>
            Commercial precision,
            <br />
            <em className="text-accent italic">cinematic</em> atmosphere.
          </h2>
          <p className="font-sans text-body-sm text-muted mt-8 max-w-measure">
            Six years producing high-impact imagery for brands, media organizations,
            and cultural institutions: every project approached as a precise visual
            problem to solve.
          </p>
          <Link
            href="/about"
            data-cursor="About"
            className="magnetic-btn tap-line mt-10 inline-flex items-center gap-3 font-sans text-label-sm uppercase text-accent hover:text-fg transition-colors duration-300 group"
          >
            The full story
            <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
          </Link>
        </div>
      </div>
    </section>
  )
}
