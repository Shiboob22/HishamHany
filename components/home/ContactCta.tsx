'use client'

import Link from 'next/link'
import { useReveal } from '@/hooks/useReveal'
import { useMagnetic } from '@/hooks/useMagnetic'

/**
 * Closing invitation on the home narrative. The full contact experience
 * (form, response promise, channels) lives at /contact.
 */
export default function ContactCta() {
  const revealRef = useReveal<HTMLElement>('threshold', { stagger: '.cta-item' })
  const ctaRef = useMagnetic<HTMLAnchorElement>(0.4)

  return (
    <section ref={revealRef} id="contact" className="section-pad min-h-[70vh] flex flex-col justify-center relative">
      {/* Threshold rule — expands from center before the invitation fades in */}
      <div data-reveal-line className="absolute top-0 left-0 w-full h-px bg-fg/15" aria-hidden="true" />
      <div className="w-full text-center">
        <h2 className="cta-item normal-case font-serif text-display-lg text-fg">
          Start a<br />
          project
        </h2>
        <div className="cta-item mt-14">
          <Link
            ref={ctaRef}
            href="/contact"
            data-cursor="Inquire"
            className="btn-fill btn-cta btn-cta--lg magnetic-btn"
          >
            Inquire
          </Link>
        </div>
        {/* Closing bookend — the page opens on the name and closes on the line. */}
        <p className="cta-item mt-16 font-serif italic text-display-sm text-muted" style={{ lineHeight: 1.1 }}>
          Where light becomes language.
        </p>
      </div>
    </section>
  )
}
