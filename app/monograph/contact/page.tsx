'use client'

import { useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { SITE } from '@/lib/site'
import { useScene, gsap } from '../scene'

const CHANNELS = [
  { k: 'Email', v: SITE.email, href: `mailto:${SITE.email}` },
  { k: 'WhatsApp', v: SITE.phone, href: SITE.social.whatsapp },
  { k: 'Instagram', v: '@hishamhany.ph', href: SITE.social.instagram },
  { k: 'Behance', v: 'hishamhany1', href: SITE.social.behance },
]

export default function MonographContact() {
  const root = useRef<HTMLDivElement>(null)

  useScene(root, () => {
    // Back cover: the book closes over the portrait — a spine sweeps across.
    gsap
      .timeline({ scrollTrigger: { trigger: '.mg-back', start: 'top top', end: '+=140%', scrub: 1, pin: true } })
      .fromTo('.mg-back-plate', { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 62%)', ease: 'power1.inOut' }, 0)
      .fromTo('.mg-back-copy', { opacity: 0, x: -40 }, { opacity: 1, x: 0, ease: 'none' }, 0.35)
  })

  return (
    <div ref={root}>
      <section className="mg-back" data-chapter="Back cover">
        <div className="mg-back-plate">
          <Image src="/images/hisham-portrait-v2.jpg" alt="Hisham Hany" fill priority sizes="100vw" />
        </div>
        <div className="mg-back-copy">
          <p className="mg-eyebrow">Colophon</p>
          <h1>
            Commission <em>the next chapter.</em>
          </h1>
          <dl className="mg-channels">
            {CHANNELS.map((c) => (
              <div key={c.k}>
                <dt>{c.k}</dt>
                <dd>
                  <a href={c.href} target={c.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                    {c.v}
                  </a>
                </dd>
              </div>
            ))}
          </dl>
          <Link href="/contact" className="mg-btn">
            Write a brief →
          </Link>
          <p className="mg-imprint">Set in Bodoni Moda and Spline Sans Mono. Photographed in Cairo. Vol. 01, 2026.</p>
        </div>
      </section>
    </div>
  )
}
