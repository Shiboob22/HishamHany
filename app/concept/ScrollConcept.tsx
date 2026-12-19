'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import './concept.css'

const img = (p: string) => encodeURI(`/images/${p}`)

// Hero is two separated layers of one New Capital shot: dome behind, chandelier cut out in front.
const HERO_DOME = '/images/concept/hero-dome.webp'
const HERO_CHANDELIER = '/images/concept/hero-chandelier.webp'

const STATEMENT =
  'I make photographs for brands that want to be looked at twice. Cars, clothes, buildings, crowds. Same rule every time: find the light first, then the frame.'

const REEL = [
  { no: '01', title: 'Automotive', client: 'Mercedes GLE 450', src: img('Automotive/GLE-450/GLE450_car-021.JPG') },
  { no: '02', title: 'Fashion', client: 'Glitch Goods', src: img('Fashion/GLITCH GOODS/Gitch set/Glitch_set-Hero.jpg') },
  { no: '03', title: 'Product', client: 'Girl Bag', src: img('Fashion/Girl bag/GirlBag_product-001.jpg') },
  { no: '04', title: 'Mobility', client: 'Glide Scooter', src: img('Automotive/Glide scooter/hero.JPG') },
  { no: '05', title: 'Events', client: 'Isis Festival', src: img('Events/Isis festival event/Isis_glitchybag-001.jpg') },
  { no: '06', title: 'Kids', client: 'Baby Gang', src: img('Childs/FAshion/Baby gang/BabyGang_fashion-001.jpg') },
]

const GRID = [
  'NewCapital_architecture-001.JPG',
  'NewCapital_architecture-003.JPG',
  'NewCapital_architecture-005.JPG',
  'NewCapital_architecture-006.JPG',
  'NewCapital_architecture- Hero.JPG',
  'NewCapital_architecture-007.JPG',
  'NewCapital_architecture-008.JPG',
  'NewCapital_architecture-009.JPG',
  'NewCapital_architecture-001.JPG',
].map((f) => img(`New capital/${f}`))

const PROCESS = [
  { k: 'Brief', d: 'One call. What the picture has to do, where it lives, who it has to stop.' },
  { k: 'Light', d: 'Location scout and light plan before a single camera comes out of the bag.' },
  { k: 'Frame', d: 'The shoot. Tight crew, fast calls, every setup built around the hero frame.' },
  { k: 'Deliver', d: 'Graded selects in 72 hours, cut to every format the campaign needs.' },
]

export default function ScrollConcept() {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    // Mobile address-bar show/hide resizes the viewport; don't re-measure pins on it.
    ScrollTrigger.config({ ignoreMobileResize: true })
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const lenis = new Lenis({ lerp: 0.09 })
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (t: number) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    const ctx = gsap.context(() => {
      // HUD: frame counter + section label follow overall progress.
      const counter = document.querySelector<HTMLElement>('[data-hud-frame]')
      const bar = document.querySelector<HTMLElement>('[data-hud-bar]')
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (s) => {
          if (counter) counter.textContent = String(Math.round(s.progress * 239) + 1).padStart(3, '0')
          if (bar) bar.style.transform = `scaleX(${s.progress})`
        },
      })
      // 1. Aperture opens: a small frame grows to full bleed, the name splits around it.
      gsap
        .timeline({ scrollTrigger: { trigger: '.cx-hero', start: 'top top', end: '+=200%', scrub: 1, pin: true } })
        .fromTo('.cx-aperture', { clipPath: 'inset(34% 38% 34% 38%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none' }, 0)
        .fromTo('.cx-aperture img', { scale: 1.5 }, { scale: 1, ease: 'none' }, 0)
        .to('.cx-name-l', { xPercent: -140, opacity: 0, ease: 'power1.in' }, 0)
        .to('.cx-name-r', { xPercent: 140, opacity: 0, ease: 'power1.in' }, 0)
        .to('.cx-hero-meta', { opacity: 0, y: -40, ease: 'none' }, 0)
        .fromTo('.cx-chandelier', { yPercent: -105, scale: 0.8 }, { yPercent: 0, scale: 1, ease: 'power2.out' }, 0.1)
        .fromTo('.cx-hero-caption', { opacity: 0, y: 40 }, { opacity: 1, y: 0, ease: 'none' }, 0.6)

      // 2. Statement develops word by word, like a print in the tray.
      gsap.fromTo(
        '.cx-word',
        { opacity: 0.12 },
        {
          opacity: 1,
          stagger: 0.1,
          ease: 'none',
          scrollTrigger: { trigger: '.cx-statement', start: 'top 70%', end: 'bottom 60%', scrub: true },
        },
      )

      // 3. Contact-sheet reel: vertical scroll drives a horizontal track.
      const track = document.querySelector<HTMLElement>('.cx-reel-track')!
      const reelTween = gsap.to(track, {
        x: () => -(track.scrollWidth - innerWidth),
        ease: 'none',
        scrollTrigger: {
          trigger: '.cx-reel',
          start: 'top top',
          end: () => `+=${track.scrollWidth - innerWidth}`,
          scrub: 1,
          pin: true,
          invalidateOnRefresh: true,
        },
      })
      gsap.utils.toArray<HTMLElement>('.cx-frame img').forEach((el) => {
        gsap.fromTo(
          el,
          { xPercent: -12 },
          {
            xPercent: 12,
            ease: 'none',
            scrollTrigger: { trigger: el.parentElement, containerAnimation: reelTween, start: 'left right', end: 'right left', scrub: true },
          },
        )
      })

      // 4. Grid collapses into one frame: the centre tile scales to full bleed, the rest leave.
      gsap
        .timeline({ scrollTrigger: { trigger: '.cx-zoom', start: 'top top', end: '+=180%', scrub: 1, pin: true } })
        .to('.cx-tile:not(.is-center)', { opacity: 0, scale: 0.6, stagger: { each: 0.02, from: 'center' }, ease: 'power1.in' }, 0)
        .to('.cx-tile.is-center', { scale: () => Math.max(innerWidth / (innerWidth * 0.26), innerHeight / (innerHeight * 0.26)), ease: 'power2.inOut' }, 0)
        .fromTo('.cx-zoom-title', { opacity: 0, y: 60 }, { opacity: 1, y: 0 }, 0.55)

      // 5. Process cards stack and recede.
      const cards = gsap.utils.toArray<HTMLElement>('.cx-card')
      cards.forEach((card, i) => {
        if (i === cards.length - 1) return
        gsap.to(card, {
          scale: 0.9,
          filter: 'brightness(0.6)',
          ease: 'none',
          scrollTrigger: { trigger: cards[i + 1], start: 'top 55%', end: 'top 15%', scrub: true },
        })
      })

      // 6. Iris closes on the portrait as the CTA lands.
      gsap
        .timeline({ scrollTrigger: { trigger: '.cx-end', start: 'top top', end: '+=150%', scrub: 1, pin: true } })
        .fromTo('.cx-iris', { clipPath: 'circle(75% at 50% 50%)' }, { clipPath: 'circle(17% at 50% 30%)', ease: 'none' }, 0)
        .fromTo('.cx-end-copy', { opacity: 0, y: 50 }, { opacity: 1, y: 0 }, 0.5)

      // Created after the pins so their start/end include pin spacing.
      gsap.utils.toArray<HTMLElement>('[data-chapter]').forEach((el) => {
        const spacer = el.parentElement?.classList.contains('pin-spacer') ? el.parentElement : el
        ScrollTrigger.create({
          trigger: spacer,
          start: 'top center',
          end: 'bottom center',
          onToggle: (s) => {
            if (s.isActive) document.querySelector('[data-hud-label]')!.textContent = el.dataset.chapter!
          },
        })
      })
    }, root)

    return () => {
      ctx.revert()
      gsap.ticker.remove(tick)
      lenis.destroy()
    }
  }, [])

  return (
    <div ref={root} className="cx">
      <div className="cx-hud" aria-hidden>
        <span>HH / Exposure</span>
        <span data-hud-label>Open</span>
        <span>
          FR <b data-hud-frame>001</b>/240
        </span>
        <i data-hud-bar />
      </div>

      {/* 1 — Aperture */}
      <section className="cx-hero" data-chapter="Open">
        <div className="cx-aperture">
          <img src={HERO_DOME} alt="Mosque dome, New Capital" />
        </div>
        <h1 className="cx-name">
          <span className="cx-name-l">Hisham</span>
          <span className="cx-name-r">Hany</span>
        </h1>
        <img className="cx-chandelier" src={HERO_CHANDELIER} alt="" />
        <div className="cx-hero-meta">
          <span>Photographer — Cairo</span>
          <span>1/250 · f2.8 · ISO 100</span>
          <span>Scroll to expose ↓</span>
        </div>
        <p className="cx-hero-caption">Automotive · Fashion · Commercial — worldwide by commission</p>
      </section>

      {/* 2 — Statement */}
      <section className="cx-statement" data-chapter="Statement">
        <p className="cx-eyebrow">( 01 ) The rule</p>
        <p className="cx-statement-text">
          {STATEMENT.split(' ').map((w, i) => (
            <span key={i} className="cx-word">
              {w}{' '}
            </span>
          ))}
        </p>
      </section>

      {/* 3 — Contact-sheet reel */}
      <section className="cx-reel" data-chapter="Contact sheet">
        <div className="cx-reel-track">
          <div className="cx-reel-intro">
            <p className="cx-eyebrow">( 02 ) Contact sheet</p>
            <h2>
              Six rolls,
              <br />
              <em>one eye.</em>
            </h2>
          </div>
          {REEL.map((r) => (
            <figure key={r.no} className="cx-frame">
              <div className="cx-frame-img">
                <img src={r.src} alt={`${r.title} — ${r.client}`} loading="lazy" />
              </div>
              <figcaption>
                <span>{r.no}</span>
                <strong>{r.title}</strong>
                <span>{r.client}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* 4 — Grid to single frame */}
      <section className="cx-zoom" data-chapter="Architecture">
        <div className="cx-grid">
          {GRID.map((src, i) => (
            <div key={i} className={`cx-tile${i === 4 ? ' is-center' : ''}`}>
              <img src={src} alt="" loading="lazy" />
            </div>
          ))}
        </div>
        <div className="cx-zoom-title">
          <p className="cx-eyebrow">( 03 ) New Capital</p>
          <h2>
            Nine frames.
            <br />
            <em>Keep one.</em>
          </h2>
        </div>
      </section>

      {/* 5 — Process */}
      <section className="cx-process" data-chapter="Process">
        <p className="cx-eyebrow cx-process-eyebrow">( 04 ) How a commission runs</p>
        {PROCESS.map((p, i) => (
          <article key={p.k} className="cx-card" style={{ top: `${12 + i * 3}vh` }}>
            <span className="cx-card-no">0{i + 1}</span>
            <h3>{p.k}</h3>
            <p>{p.d}</p>
          </article>
        ))}
      </section>

      {/* 6 — Iris close + CTA */}
      <section className="cx-end" data-chapter="Commission">
        <div className="cx-iris">
          <img src={img('hisham-portrait-v4.jpg')} alt="Hisham Hany" />
        </div>
        <div className="cx-end-copy">
          <p className="cx-eyebrow">( 05 ) Next frame</p>
          <h2>
            Have something
            <br />
            <em>worth a second look?</em>
          </h2>
          <a href="/contact">Commission a shoot →</a>
        </div>
      </section>
    </div>
  )
}
