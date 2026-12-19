'use client'

import { useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import type { Project } from '@/lib/projects'
import type { Service } from '@/lib/services'
import { useScene, gsap } from './scene'

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII']

const FOREWORD = [
  'This book is a working record.',
  'Cars under hard Cairo light, clothes on the street,',
  'a city still being built, and the people in between.',
  'Every plate began the same way:',
  'one conversation, then the light, then the frame.',
]

export default function HomeMono({
  spreads,
  chapters,
}: {
  spreads: Project[]
  chapters: (Service & { cover: string })[]
}) {
  const root = useRef<HTMLDivElement>(null)

  useScene(root, () => {
    // Cover: a printed plate grows to full bleed, then the camera walks through
    // the crowd: near layers rush past, the stage and the pyramid barely move.
    const media = document.querySelector<HTMLElement>('.mg-cover-media')!
    const medias = gsap.utils.toArray<HTMLElement>('.mg-cover-media')
    const plate = () => Math.min(0.55, (innerWidth * 0.9) / media.offsetWidth, (innerHeight * 0.5) / media.offsetHeight)
    gsap
      .timeline({ scrollTrigger: { trigger: '.mg-cover', start: 'top top', end: '+=240%', scrub: 1, pin: true, invalidateOnRefresh: true } })
      .fromTo(medias, { scale: plate, yPercent: 10 }, { scale: 1, yPercent: 0, ease: 'power2.inOut', duration: 0.45 }, 0)
      .to('.mg-cover-lines', { opacity: 0, ease: 'none', duration: 0.2 }, 0)
      .to('.mg-cover-title', { yPercent: 30, ease: 'none', duration: 0.45 }, 0)
      .to('.mg-layer--far', { scale: 1.06, ease: 'none', duration: 0.55 }, 0.4)
      .to('.mg-layer--mid', { scale: 1.12, ease: 'none', duration: 0.55 }, 0.4)
      .to('.mg-layer--stage', { scale: 1.25, ease: 'none', duration: 0.55 }, 0.4)
      .to('.mg-layer--crowd', { scale: 1.8, yPercent: 18, ease: 'power1.in', duration: 0.5 }, 0.4)
      .to('.mg-layer--hand', { scale: 2.4, xPercent: -30, yPercent: 15, ease: 'power1.in', duration: 0.42 }, 0.4)
      .to('.mg-layer--crowd, .mg-layer--hand', { opacity: 0, ease: 'none', duration: 0.1 }, 0.8)
      .to('.mg-layer--far, .mg-layer--mid, .mg-layer--stage', { filter: 'brightness(0.35)', ease: 'none', duration: 0.15 }, 0.8)
      .fromTo('.mg-cover-vol', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.12 }, 0.88)

    // Foreword: each line is set, like type dropping into the forme.
    gsap.utils.toArray<HTMLElement>('.mg-foreword-line > span').forEach((line) => {
      gsap.fromTo(
        line,
        { yPercent: 110 },
        { yPercent: 0, ease: 'none', scrollTrigger: { trigger: line.parentElement, start: 'top 88%', end: 'top 62%', scrub: true } },
      )
    })

    // Plates: each spread turns in over the last, its shadow riding the turning edge.
    const turns = gsap.utils.toArray<HTMLElement>('.mg-spread').slice(1)
    const tl = gsap.timeline({
      scrollTrigger: { trigger: '.mg-plates', start: 'top top', end: `+=${turns.length * 100}%`, scrub: 1, pin: true },
    })
    turns.forEach((s, i) => {
      tl.fromTo(s, { clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0%)', ease: 'power1.inOut' }, i)
        .fromTo(s.querySelector('.mg-spread-edge'), { left: '100%', opacity: 1 }, { left: '0%', opacity: 0, ease: 'power1.inOut' }, i)
        .fromTo(s.querySelector('.mg-spread-img img'), { scale: 1.25 }, { scale: 1, ease: 'none' }, i)
    })

    // Chapter openers: the numeral shrinks to a folio mark while the plate develops.
    gsap.utils.toArray<HTMLElement>('.mg-chapter').forEach((ch) => {
      gsap.fromTo(
        ch.querySelector('.mg-chapter-num'),
        { scale: 1.6, opacity: 0.15 },
        { scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: ch, start: 'top bottom', end: 'top 20%', scrub: true } },
      )
      gsap.fromTo(
        ch.querySelector('.mg-chapter-plate'),
        { clipPath: 'inset(100% 0 0 0)' },
        { clipPath: 'inset(0% 0 0 0)', ease: 'none', scrollTrigger: { trigger: ch, start: 'top 80%', end: 'top 10%', scrub: true } },
      )
    })

    // Colophon: the closing line draws across the page.
    gsap.fromTo('.mg-rule', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.mg-colophon', start: 'top 80%', end: 'top 30%', scrub: true } })
  })

  return (
    <div ref={root}>
      {/* Cover — one concert photograph (Binghatti, Giza) split into depth planes */}
      <section className="mg-cover" data-chapter="Cover">
        {/* Identical boxes sharing one scale tween keep every plane registered;
            the title sits behind everything but the sky and pyramid. */}
        <div className="mg-cover-media">
          <div className="mg-layer mg-layer--far">
            <Image src="/images/monograph/stage/far.webp" alt="" fill priority sizes="150vw" />
          </div>
        </div>
        <h1 className="mg-cover-title">
          Hisham <em>Hany</em>
        </h1>
        <div className="mg-cover-media">
          <div className="mg-layer mg-layer--mid">
            <Image src="/images/monograph/stage/mid.webp" alt="" fill priority sizes="150vw" />
          </div>
        </div>
        <div className="mg-cover-media">
          <div className="mg-layer mg-layer--stage">
            <Image src="/images/monograph/stage/stage.webp" alt="A singer on stage before the pyramids, Binghatti event" fill priority sizes="150vw" />
          </div>
        </div>
        <div className="mg-cover-media">
          <div className="mg-layer mg-layer--crowd">
            <Image src="/images/monograph/stage/crowd.webp" alt="" fill priority sizes="150vw" />
          </div>
        </div>
        <div className="mg-cover-media">
          <div className="mg-layer mg-layer--hand">
            <Image src="/images/monograph/stage/hand.webp" alt="" fill priority sizes="150vw" />
          </div>
        </div>
        <div className="mg-cover-lines">
          <span>Vol. 01</span>
          <span>Commercial · Automotive · Fashion</span>
          <span>Cairo, 2019 — 2026</span>
        </div>
        <p className="mg-cover-vol">
          A monograph in plates. <span>Scroll to open ↓</span>
        </p>
      </section>

      {/* Foreword */}
      <section className="mg-foreword mg-paper" data-chapter="Foreword">
        <p className="mg-eyebrow">Foreword</p>
        <p className="mg-foreword-text">
          {FOREWORD.map((l) => (
            <span key={l} className="mg-foreword-line">
              <span>{l}</span>
            </span>
          ))}
        </p>
        <p className="mg-sign">— Hisham Hany, photographer</p>
      </section>

      {/* Plates — spreads that turn */}
      <section className="mg-plates" data-chapter="Plates">
        {spreads.map((p, i) => (
          <article key={p.slug} className="mg-spread" style={{ zIndex: i + 1 }}>
            <div className="mg-spread-img">
              <Image src={p.image} alt={`${p.title} — ${p.subtitle ?? ''}`} fill sizes="(max-width: 768px) 100vw, 55vw" />
            </div>
            <div className="mg-spread-text">
              <span className="mg-plate-no">Plate {String(i + 1).padStart(2, '0')}</span>
              <h2>
                {p.title}
                <br />
                <em>{p.subtitle}</em>
              </h2>
              <dl>
                <dt>Client</dt>
                <dd>{p.client}</dd>
                <dt>Year</dt>
                <dd>{p.year}</dd>
                <dt>Field</dt>
                <dd>{p.category}</dd>
              </dl>
              <Link href={`/monograph/work/${p.slug}`} className="mg-link">
                Read the chapter →
              </Link>
            </div>
            <i className="mg-spread-edge" aria-hidden />
          </article>
        ))}
      </section>

      {/* Chapters — the five productions */}
      <section className="mg-chapters mg-paper" data-chapter="Chapters">
        {chapters.map((c, i) => (
          <article key={c.slug} className="mg-chapter">
            <span className="mg-chapter-num">{ROMAN[i]}</span>
            <div className="mg-chapter-body">
              <p className="mg-eyebrow">{c.eyebrow}</p>
              <h3>{c.title}</h3>
              <p>{c.description}</p>
              <Link href="/monograph/services" className="mg-link">
                The production →
              </Link>
            </div>
            <div className="mg-chapter-plate">
              <Image src={c.cover} alt="" fill sizes="(max-width: 768px) 90vw, 30vw" />
            </div>
          </article>
        ))}
      </section>

      {/* Colophon */}
      <section className="mg-colophon" data-chapter="Colophon">
        <p className="mg-eyebrow">Colophon</p>
        <h2>
          This book is still being made.
          <br />
          <em>The next chapter could be yours.</em>
        </h2>
        <i className="mg-rule" />
        <div className="mg-colophon-links">
          <Link href="/monograph/work" className="mg-link">Contents</Link>
          <Link href="/monograph/contact" className="mg-btn">Commission a chapter →</Link>
        </div>
      </section>
    </div>
  )
}
