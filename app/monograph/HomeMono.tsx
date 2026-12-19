'use client'

import { Fragment, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useScene, gsap } from './scene'

export type Stop = {
  slug: string
  image: string
  focus: string
  word: string
  title: string
  subtitle: string
  facts: string
  line: string
}
type Channel = { k: string; v: string; href: string }

const PLANES = ['far', 'mid', 'stage', 'crowd', 'hand'] as const
const SEAM = 0.14 // crossfade band, in viewport heights of scroll
// Scroll each leg owns, in viewport heights: the crowd (the peak) gets the most.
const W = [2.4, 1.3, 1.2, 1.4, 1.1, 1.2]
const START = W.map((_, i) => W.slice(0, i).reduce((a, b) => a + b, 0))
const TOTAL = W.reduce((a, b) => a + b, 0)

/**
 * One night, one fixed stage. Scroll is the camera: it walks through the concert
 * crowd, pushes into the dark of the stage, and every next photograph rises out of
 * that same black. Nothing scrolls past; the only element in flow is the track.
 */
export default function HomeMono({ stops, channels }: { stops: Stop[]; channels: Channel[] }) {
  const root = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const names = ['The crowd', ...stops.map((s) => s.title), 'Hisham']

  useScene(root, () => {
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: '.wf-track',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.6,
        onUpdate: (self) => {
          const t = self.progress * TOTAL
          let i = 0
          while (i < W.length - 1 && t >= START[i + 1]) i++
          setActive(i)
        },
      },
    })

    // Leg 0: the crowd. Near planes rush past, the stage barely moves, the sky not at all.
    tl.to('.wf-hero-intro', { opacity: 0, duration: 0.3 }, 0.1)
      .to('.mg-cover-title', { yPercent: -60, duration: 1.4 }, 0)
      .to('.mg-cover-title', { opacity: 0, duration: 0.4 }, 1.0)
      .to('.mg-layer--far', { scale: 1.08, duration: 2.4 }, 0)
      .to('.mg-layer--mid', { scale: 1.16, duration: 2.4 }, 0)
      .to('.mg-layer--stage', { scale: 1.45, duration: 2.4 }, 0)
      .to('.mg-layer--crowd', { scale: 1.9, yPercent: 20, ease: 'power1.in', duration: 1.4 }, 0.2)
      .to('.mg-layer--crowd', { opacity: 0, duration: 0.3 }, 1.4)
      .to('.mg-layer--hand', { scale: 2.6, xPercent: -35, yPercent: 15, ease: 'power1.in', duration: 1.2 }, 0.2)
      .to('.mg-layer--hand', { opacity: 0, duration: 0.3 }, 1.2)
      .fromTo('.wf-hero-peak', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.25 }, 1.45)
      .to('.wf-hero-peak', { opacity: 0, duration: 0.15 }, 1.95)
      .to('.wf-hero .mg-layer', { filter: 'brightness(0.06)', duration: 0.22 }, W[0] - 0.22)

    // Legs 1..n: each rises out of the previous one's black, one-sided, so the ground never shows.
    gsap.utils.toArray<HTMLElement>('.wf-leg').forEach((leg, i) => {
      if (i === 0) return
      const c = START[i]
      const w = W[i]
      const last = i === W.length - 1
      const q = gsap.utils.selector(leg)
      tl.fromTo(leg, { autoAlpha: 0 }, { autoAlpha: 1, duration: SEAM }, c - SEAM / 2)
        .set('.wf-leg', { autoAlpha: (j: number) => (j === i ? 1 : 0) }, c + SEAM / 2)
        .fromTo(q('.wf-img'), { filter: 'brightness(0.06)' }, { filter: 'brightness(1)', duration: 0.22 }, c - SEAM / 2)
        .fromTo(q('.wf-img'), { scale: last ? 1.18 : 1 }, { scale: last ? 1 : 1.3, duration: w + SEAM / 2 }, c - SEAM / 2)
        .fromTo(q('.wf-copy'), { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.2 }, c + 0.15)
      if (q('.wf-word').length) tl.fromTo(q('.wf-word'), { xPercent: 8 }, { xPercent: -22, duration: w }, c)
      if (!last) {
        tl.to(q('.wf-copy'), { opacity: 0, y: -30, duration: 0.15 }, c + w - 0.4)
          .to(q('.wf-img'), { filter: 'brightness(0.06)', duration: 0.22 }, c + w - 0.22)
      }
    })
  })

  const go = (i: number) => (e: React.MouseEvent) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return // plain anchor jump
    e.preventDefault()
    const y = i === 0 ? 0 : (START[i] + SEAM) * innerHeight
    const lenis = (window as unknown as { mgLenis?: { scrollTo: (y: number) => void } }).mgLenis
    if (lenis) lenis.scrollTo(y)
    else scrollTo({ top: y, behavior: 'smooth' })
  }

  // The dial writes one variable; every photograph, ground and accent reads it.
  const expose = (e: React.ChangeEvent<HTMLInputElement>) => root.current?.style.setProperty('--ev', e.target.value)

  return (
    <div ref={root} className="wf">
      <div className="wf-stage">
        {/* Leg 0: the concert, five planes; the title sits behind all but the sky. */}
        <section className="wf-leg wf-hero" id="stop-0" aria-label="The crowd">
          <div className="wf-media">
            {PLANES.map((n, i) => (
              <Fragment key={n}>
                {i === 1 && (
                  <h1 className="mg-cover-title">
                    Hisham <em>Hany</em>
                  </h1>
                )}
                <div className="mg-cover-media">
                  <div className={`mg-layer mg-layer--${n}`}>
                    <Image
                      src={`/images/monograph/stage/${n}.webp`}
                      alt={n === 'stage' ? 'A singer on stage before the pyramids at a Binghatti launch' : ''}
                      fill
                      priority
                      sizes="150vw"
                    />
                  </div>
                </div>
              </Fragment>
            ))}
          </div>
          <p className="wf-hero-intro">Photographer · Cairo · Commercial · Automotive · Fashion · Editorial</p>
          <div className="wf-hero-peak">
            <p className="wf-facts">Editorial · Binghatti · 2024 · Cairo</p>
            <p className="wf-big">
              Every frame had to stand alone <em>as a portrait.</em>
            </p>
            <Link href="/monograph/work/binghatti-cairo-launch-activation" className="wf-link">
              Open the project
            </Link>
          </div>
        </section>

        {stops.map((s, i) => (
          <section key={s.slug} className="wf-leg" id={`stop-${i + 1}`} aria-label={s.title}>
            <div className="wf-media">
              <div className="wf-img" style={{ transformOrigin: s.focus }}>
                <Image src={s.image} alt={`${s.title}, ${s.subtitle}`} fill sizes="100vw" style={{ objectPosition: s.focus }} />
              </div>
            </div>
            <span className="wf-word" aria-hidden>
              {s.word}
            </span>
            <div className={`wf-copy ${i % 2 ? 'wf-copy--trail' : 'wf-copy--lead'}`}>
              <p className="wf-facts">{s.facts}</p>
              <h2 className="wf-title">
                {s.title} <em>{s.subtitle}</em>
              </h2>
              <p className="wf-line">{s.line}</p>
              <Link href={`/monograph/work/${s.slug}`} className="wf-link">
                Open the project
              </Link>
            </div>
          </section>
        ))}

        {/* Arrival: the man behind the camera, and the way to reach him. */}
        <section className="wf-leg wf-arrive" id={`stop-${W.length - 1}`} aria-label="Hisham Hany">
          <div className="wf-media">
            <div className="wf-img" style={{ transformOrigin: '40% 40%' }}>
              <Image src="/images/hisham-portrait-v2.jpg" alt="Hisham Hany with his camera" fill sizes="100vw" style={{ objectPosition: '40% 30%' }} />
            </div>
          </div>
          <div className="wf-copy wf-copy--trail">
            <p className="wf-facts">Photographer · Cairo, Egypt</p>
            <h2 className="wf-title">
              Hisham <em>Hany</em>
            </h2>
            <ul className="wf-channels">
              {channels.map((c) => (
                <li key={c.k}>
                  <span>{c.k}</span>
                  <a href={c.href} target={c.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                    {c.v}
                  </a>
                </li>
              ))}
            </ul>
            <Link href="/contact" className="wf-cta">
              Write a brief
            </Link>
          </div>
        </section>
      </div>

      {/* The map: every stop of the night, clickable, with the current one marked. */}
      <nav className="wf-map" aria-label="Stops">
        <Link href="/monograph" className="wf-mark">
          Hisham Hany
        </Link>
        <ol>
          {names.map((n, i) => (
            <li key={n}>
              <a href={`#stop-${i}`} onClick={go(i)} aria-current={i === active ? 'location' : undefined}>
                {n}
              </a>
            </li>
          ))}
        </ol>
        <p className="wf-pages">
          <Link href="/monograph/work">Contents</Link> <Link href="/monograph/about">About</Link>{' '}
          <Link href="/monograph/services">Services</Link>
        </p>
      </nav>

      <label className="wf-dial">
        <span>Exposure</span>
        <input type="range" min={-1} max={1} step={0.01} defaultValue={0} onChange={expose} aria-label="Exposure, night to day" />
      </label>

      <div className="wf-track" style={{ height: `${(TOTAL + 1) * 100}svh` }} aria-hidden />
    </div>
  )
}
