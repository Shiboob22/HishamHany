'use client'

import { useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import type { Project } from '@/lib/projects'
import { useScene, gsap } from '../../scene'

export default function CaseMono({
  project: p,
  plates,
  next,
  chapter,
}: {
  project: Project
  plates: string[]
  next: Project
  chapter: number
}) {
  const root = useRef<HTMLDivElement>(null)
  const overview = p.editorial?.overview ?? (p.description ? [p.description] : [])
  const quote = p.editorial?.direction
  const pairs: string[][] = []
  for (let i = 0; i < plates.length; i += 2) pairs.push(plates.slice(i, i + 2))

  useScene(root, () => {
    // Opening: the full-bleed hero settles into a printed plate with margins.
    gsap
      .timeline({ scrollTrigger: { trigger: '.mg-case-cover', start: 'top top', end: '+=120%', scrub: 1, pin: true } })
      .fromTo('.mg-case-hero', { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(10% 8% 18% 8%)', ease: 'none' }, 0)
      .fromTo('.mg-case-hero img', { scale: 1.15 }, { scale: 1, ease: 'none' }, 0)
      .fromTo('.mg-case-title', { yPercent: 0, opacity: 1 }, { yPercent: 60, opacity: 0, ease: 'none' }, 0)
      .fromTo('.mg-case-cap', { opacity: 0 }, { opacity: 1, ease: 'none' }, 0.6)

    // Spreads: vertical scroll leafs through the chapter sideways.
    const track = document.querySelector<HTMLElement>('.mg-case-track')
    if (track) {
      gsap.to(track, {
        x: () => -(track.scrollWidth - innerWidth),
        ease: 'none',
        scrollTrigger: {
          trigger: '.mg-case-spreads',
          start: 'top top',
          end: () => `+=${track.scrollWidth - innerWidth}`,
          scrub: 1,
          pin: true,
          invalidateOnRefresh: true,
        },
      })
    }

    if (quote) {
      gsap.fromTo('.mg-quote-word', { opacity: 0.12 }, { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: '.mg-quote', start: 'top 75%', end: 'bottom 55%', scrub: true } })
    }

    // Next chapter: its plate opens up as you reach the end of this one.
    gsap.fromTo('.mg-next-img', { clipPath: 'inset(22% 30% 22% 30%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: '.mg-next', start: 'top 85%', end: 'top 10%', scrub: true } })
  })

  return (
    <div ref={root}>
      <section className="mg-case-cover" data-chapter={`Chapter ${chapter}`}>
        <div className="mg-case-hero">
          <Image src={p.image} alt={`${p.title} ${p.subtitle ?? ''}`} fill priority sizes="100vw" />
        </div>
        <h1 className="mg-case-title">
          <span className="mg-eyebrow">Chapter {String(chapter).padStart(2, '0')} · {p.category}</span>
          {p.title}
          <br />
          <em>{p.subtitle}</em>
        </h1>
        <p className="mg-case-cap">
          Plate {String(chapter).padStart(2, '0')}.1 — {p.client}, {p.location ?? 'Cairo'}, {p.year}
        </p>
      </section>

      <section className="mg-case-text mg-paper" data-chapter="Notes">
        <dl className="mg-facts">
          <dt>Client</dt>
          <dd>{p.client}</dd>
          <dt>Year</dt>
          <dd>{p.year}</dd>
          {p.location && (
            <>
              <dt>Location</dt>
              <dd>{p.location}</dd>
            </>
          )}
          {p.scope && (
            <>
              <dt>Scope</dt>
              <dd>{p.scope}</dd>
            </>
          )}
          {p.output && (
            <>
              <dt>Output</dt>
              <dd>{p.output}</dd>
            </>
          )}
        </dl>
        <div className="mg-case-body">
          {overview.map((para, i) => (
            <p key={i} className={i === 0 ? 'mg-lead' : undefined}>
              {para}
            </p>
          ))}
        </div>
      </section>

      {pairs.length > 0 && (
        <section className="mg-case-spreads" data-chapter="Plates">
          <div className="mg-case-track">
            {pairs.map((pair, i) => (
              <figure key={i} className="mg-case-spread">
                <div className="mg-case-pages">
                  {pair.map((src, j) => (
                    <div key={src} className="mg-case-page">
                      <Image src={src} alt="" fill sizes="(max-width: 768px) 80vw, 35vw" />
                    </div>
                  ))}
                </div>
                <figcaption>
                  Plates {String(chapter).padStart(2, '0')}.{i * 2 + 2}
                  {pair.length > 1 ? `–${i * 2 + 3}` : ''}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {quote && (
        <section className="mg-quote mg-paper" data-chapter="Direction">
          <p className="mg-eyebrow">Direction</p>
          <blockquote>
            {quote.split(' ').map((w, i) => (
              <span key={i} className="mg-quote-word">
                {w}{' '}
              </span>
            ))}
          </blockquote>
        </section>
      )}

      <section className="mg-next" data-chapter="Next chapter">
        <Link href={`/monograph/work/${next.slug}`} className="mg-next-link">
          <div className="mg-next-img">
            <Image src={next.image} alt="" fill sizes="100vw" />
          </div>
          <span className="mg-next-copy">
            <span className="mg-eyebrow">Next chapter</span>
            <span className="mg-next-title">
              {next.title} <em>{next.subtitle}</em> →
            </span>
          </span>
        </Link>
      </section>
    </div>
  )
}
