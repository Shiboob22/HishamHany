'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Logo from '@/components/Logo'
import HeroStage from './HeroStage'

gsap.registerPlugin(ScrollTrigger)

export type Work = {
  slug: string
  title: string
  subtitle: string
  image: string
  aspect: 'portrait' | 'landscape'
  meta: string
  role: string
  output: string
}

const NAV = [
  { id: 'work', label: 'Work' },
  { id: 'approach', label: 'Approach' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
]

// Asymmetric placement on a 12-column grid, cycled. Offsets create the editorial stagger.
const PLACE = [
  'md:col-span-7',
  'md:col-span-4 md:col-start-9 md:mt-48',
  'md:col-span-5 md:col-start-2',
  'md:col-span-6 md:col-start-7 md:mt-24',
  'md:col-span-4 md:col-start-3',
  'md:col-span-12',
  'md:col-span-5 md:col-start-6',
]

const APPROACH = [
  { k: 'Brief', d: 'What the picture has to do, where it will live, and who it has to stop.' },
  { k: 'Light', d: 'Scout and light plan before a camera leaves the bag.' },
  { k: 'Frame', d: 'A tight crew, every setup built around the hero frame.' },
  { k: 'Deliver', d: 'Graded selects cut to every format the campaign runs in.' },
]

export default function Editorial({
  hero,
  works,
  email,
  whatsapp,
  instagram,
}: {
  hero: Work
  works: Work[]
  email: string
  whatsapp: string
  instagram: string
}) {
  const header = useRef<HTMLElement>(null)

  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    ScrollTrigger.config({ ignoreMobileResize: true }) // address-bar show/hide must not re-measure the stage
    const lenis = reduced ? null : new Lenis({ lerp: 0.09, anchors: true })
    const tick = (t: number) => lenis?.raf(t * 1000)
    if (lenis) {
      lenis.on('scroll', ScrollTrigger.update)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
    }

    const h = header.current!
    const ctx = gsap.context(() => {
      // Hairline progress: one transform, whole page.
      const bar = h.querySelector<HTMLElement>('.ed-progress')!
      ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => (bar.style.transform = `scaleX(${s.progress})`) })

      // Header ink follows the ground under it: the last active [data-tone] in DOM order wins,
      // so nested markers (the hero's bone ending) override their section and release cleanly.
      const tones = gsap.utils.toArray<HTMLElement>('[data-tone]').filter((el) => el !== h && el.offsetParent !== null) // skip hidden markers
      let triggers: ScrollTrigger[] = [] // onToggle can fire during create, before map returns
      const setTone = () => {
        const on = triggers.filter((t) => t.isActive).pop()
        if (on) h.dataset.tone = (on.trigger as HTMLElement).dataset.tone
      }
      triggers = tones.map((el) =>
        ScrollTrigger.create({
          trigger: el,
          start: 'top 36px',
          end: 'bottom 36px',
          onToggle: () => setTone(),
        }),
      )
      setTone()

      // Active anchor in mahogany.
      NAV.forEach(({ id }) =>
        ScrollTrigger.create({
          trigger: `#${id}`,
          start: 'top center',
          end: 'bottom center',
          onToggle: (s) => h.querySelector(`a[href="#${id}"]`)?.toggleAttribute('data-active', s.isActive),
        }),
      )

      // Quiet reveals: one rise per element, once.
      if (!reduced) gsap.utils.toArray<HTMLElement>('[data-rise]').forEach((el) =>
        gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }),
      )
    })

    return () => {
      ctx.revert()
      gsap.ticker.remove(tick)
      lenis?.destroy()
    }
  }, [])

  return (
    <>
      <a href="#work" className="ed-skip">
        Skip to work
      </a>

      <header ref={header} className="ed-header" data-tone="dark">
        <Link href="/editorial" aria-label="Hisham Hany, home" className="ed-mark">
          <Logo size={44} />
        </Link>
        <nav aria-label="Sections">
          <ul className="flex gap-6 md:gap-10">
            {NAV.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} className="ed-nav-link ed-mono">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <span className="ed-progress" aria-hidden />
      </header>

      <main>
        <HeroStage tile={hero} />

        {/* ── Selected works: the hero tile above is the first entry. ── */}
        <section id="work" data-tone="light" className="ed-bone px-5 pb-40 pt-24 md:px-10 md:pt-40" aria-label="Selected works">
          <ol className="grid grid-cols-1 gap-x-8 gap-y-24 md:grid-cols-12 md:gap-y-40">
            {/* Shown only when motion is reduced, where the hero never closes into its tile. */}
            <li className="ed-reduced-only md:col-span-12">
              <WorkCard w={hero} priority />
            </li>
            {works.map((w, i) => (
              <li key={w.slug} className={PLACE[i % PLACE.length]} data-rise>
                <WorkCard w={w} />
              </li>
            ))}
          </ol>
        </section>

        {/* ── Oravue Studio: the studio behind the name. ── */}
        <section id="approach" data-tone="dark" className="ed-midnight px-5 py-32 md:px-10 md:py-48">
          <div className="grid gap-16 md:grid-cols-12">
            <div className="md:col-span-6" data-rise>
              <p className="ed-mono ed-meta-dark">Creative direction</p>
              <h2 className="ed-display mt-6 text-[clamp(2.75rem,6.5vw,6.5rem)]">
                Oravue <em>Studio</em>
              </h2>
            </div>
            <div className="md:col-span-5 md:col-start-8 md:pt-16" data-rise>
              <p className="text-[clamp(1.125rem,1.5vw,1.375rem)] leading-relaxed">
                Beyond my own commissions, I direct campaigns through Oravue Studio, for fashion brands, creative directors and
                founders across MENA and European markets.
              </p>
            </div>
          </div>
          <ol className="mt-24 grid gap-10 border-t border-[color:var(--e-bone-line)] pt-10 sm:grid-cols-2 md:mt-32 md:grid-cols-4">
            {APPROACH.map((a) => (
              <li key={a.k} data-rise>
                <h3 className="ed-display text-3xl">{a.k}</h3>
                <p className="mt-3 max-w-[30ch] text-[0.95rem] leading-relaxed opacity-80">{a.d}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* ── About ── */}
        <section id="about" data-tone="light" className="ed-bone px-5 py-32 md:px-10 md:py-44">
          <div className="grid items-end gap-12 md:grid-cols-12">
            <div className="relative aspect-[4/5] md:col-span-4 md:col-start-2" data-rise>
              <Image src="/images/hisham-portrait-v4.jpg" alt="Portrait of Hisham Hany" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
            </div>
            <div className="md:col-span-6 md:col-start-7" data-rise>
              <p className="ed-mono ed-meta">About</p>
              <p className="ed-display mt-6 text-[clamp(1.75rem,3.2vw,3rem)] leading-[1.1]">
                Commercial photographer and creative director in Cairo. Cars, clothes, buildings, people:{' '}
                <em>find the light first, then the frame.</em>
              </p>
            </div>
          </div>
        </section>

        {/* ── Contact: the one action. ── */}
        <section id="contact" data-tone="light" className="ed-bone flex min-h-[100svh] flex-col justify-center border-t border-[color:var(--e-olive)] px-5 md:px-10">
          <p className="ed-mono ed-meta">Commissions & bookings</p>
          <h2 className="ed-display mt-6 max-w-[14ch] text-[clamp(3rem,8vw,8.5rem)] leading-[0.95]">
            Have a picture that needs <em>making?</em>
          </h2>
          <a href={`mailto:${email}?subject=Commission%20inquiry`} className="ed-cta mt-14 self-start">
            {email}
          </a>
        </section>
      </main>

      <footer data-tone="dark" className="ed-midnight flex flex-col gap-6 px-5 py-10 md:flex-row md:items-center md:justify-between md:px-10">
        <Logo size={36} />
        <ul className="ed-mono flex gap-8">
          <li><a href={instagram} target="_blank" rel="noreferrer" className="ed-nav-link">Instagram</a></li>
          <li><a href={whatsapp} target="_blank" rel="noreferrer" className="ed-nav-link">WhatsApp</a></li>
        </ul>
        <p className="ed-mono opacity-80">© {new Date().getFullYear()} Hisham Hany · Cairo</p>
      </footer>
    </>
  )
}

function WorkCard({ w, priority = false }: { w: Work; priority?: boolean }) {
  return (
    <Link href={`/work/${w.slug}`} className="ed-card group block">
      <div className={`relative overflow-hidden ${w.aspect === 'portrait' ? 'aspect-[4/5]' : 'aspect-[3/2]'}`}>
        <Image
          src={w.image}
          alt={`${w.title}, ${w.subtitle}`}
          fill
          priority={priority}
          sizes="(min-width: 768px) 60vw, 100vw"
          className="ed-card-img object-cover"
        />
      </div>
      <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-t border-[color:var(--e-olive)] pt-4">
        <h3 className="ed-display text-[clamp(1.5rem,2.2vw,2.25rem)]">
          {w.title} <em>{w.subtitle}</em>
        </h3>
        <p className="ed-mono ed-meta">{w.meta}</p>
      </div>
      {(w.role || w.output) && (
        <p className="ed-mono ed-meta mt-2">
          {[w.role, w.output].filter(Boolean).join(' / ')}
        </p>
      )}
    </Link>
  )
}
