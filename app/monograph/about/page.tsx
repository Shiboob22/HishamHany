'use client'

import { useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useScene, gsap } from '../scene'

// Copy taken from the live About page (components/About.tsx, components/about/Process.tsx).
const TEXT = [
  'Photography is the art of translating brand identity into a single, indelible frame. With 6+ years producing high-impact imagery for brands, media organizations, and cultural institutions, I approach every project as a precise visual problem to solve.',
  'From sleek automotive campaigns to editorial fashion, my work lives at the intersection of commercial precision and cinematic atmosphere. Studio or on-location, I bring controlled light, composition, and narrative to every brief.',
  'Trusted to deliver 300+ publication-ready images per project under tight advertising and editorial deadlines. Precision is my discipline. The image is the message.',
]
const NOTES = ['6+ years in practice', '300+ images per project', 'Cairo · worldwide by commission']
const PRINCIPLES = [
  { t: 'One conversation before any camera', b: 'Every commission starts with the brief, not the gear. What the images need to do decides everything that follows: casting, location, light, and edit.' },
  { t: 'Controlled light, wherever the location', b: 'Studio discipline travels. A street, a site office, or a dawn roadside gets the same intentional light as a cyclorama.' },
  { t: 'The edit is part of the craft', b: 'Delivery means publication-ready frames in the formats the campaign needs. Nobody should wade through near-duplicates.' },
  { t: 'Deadlines are part of the craft', b: 'Advertising and editorial run on calendars. The work arrives on time without quality becoming a schedule conversation.' },
]

export default function MonographAbout() {
  const root = useRef<HTMLDivElement>(null)

  useScene(root, () => {
    // The portrait is printed in: grey ink first, then full tone.
    gsap.fromTo('.mg-about-portrait img', { filter: 'grayscale(1) contrast(0.6) brightness(1.4)' }, { filter: 'grayscale(1) contrast(1.05) brightness(1)', ease: 'none', scrollTrigger: { trigger: '.mg-about', start: 'top top', end: 'bottom bottom', scrub: true } })
    gsap.utils.toArray<HTMLElement>('.mg-about-para').forEach((el) => {
      gsap.fromTo(el, { opacity: 0.15, y: 30 }, { opacity: 1, y: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top 85%', end: 'top 50%', scrub: true } })
    })
    gsap.utils.toArray<HTMLElement>('.mg-note').forEach((el) => {
      gsap.fromTo(el, { opacity: 0, x: -20 }, { opacity: 1, x: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top 85%', end: 'top 60%', scrub: true } })
    })
    gsap.utils.toArray<HTMLElement>('.mg-principle').forEach((el) => {
      gsap.fromTo(el.querySelector('.mg-principle-rule'), { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 85%', end: 'top 55%', scrub: true } })
    })
  })

  return (
    <div ref={root} className="mg-paper">
      <section className="mg-about" data-chapter="The photographer">
        <div className="mg-about-portrait">
          <Image src="/images/hisham-portrait-v4.jpg" alt="Hisham Hany with camera" fill priority sizes="(max-width: 768px) 100vw, 45vw" />
          <span className="mg-plate-no">Frontispiece — the photographer at work</span>
        </div>
        <div className="mg-about-text">
          <p className="mg-eyebrow">About the photographer</p>
          <h1>
            Behind <em>the frame.</em>
          </h1>
          {TEXT.map((t, i) => (
            <div key={i} className="mg-about-row">
              <p className="mg-about-para">{t}</p>
              <span className="mg-note">{NOTES[i]}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="mg-principles" data-chapter="Principles">
        <p className="mg-eyebrow">Working principles</p>
        {PRINCIPLES.map((x, i) => (
          <article key={x.t} className="mg-principle">
            <i className="mg-principle-rule" />
            <span className="mg-principle-no">§ {i + 1}</span>
            <h2>{x.t}</h2>
            <p>{x.b}</p>
          </article>
        ))}
        <Link href="/monograph/contact" className="mg-btn">
          Commission a chapter →
        </Link>
      </section>
    </div>
  )
}
