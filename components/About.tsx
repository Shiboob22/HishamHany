'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { MOTION, gsapEase, registerMotion } from '@/lib/motion'

registerMotion()

// No figures until the facts are signed off (S0).
const philosophy = [
  'Photography is the art of translating brand identity into a single frame. I work for brands, media organizations and cultural institutions, and I treat every project as a precise visual problem to solve.',
  'From automotive campaigns to editorial fashion, my work sits where commercial precision meets atmosphere. Studio or on location, I bring controlled light, composition and narrative to every brief.',
  'I deliver publication-ready images under tight advertising and editorial deadlines. Precision is my discipline. The image is the message.',
]

export default function About() {
  const sectionRef = useRef<HTMLElement>(null)
  const textRef    = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ease = gsapEase()
    const ctx = gsap.context(() => {
      // Paragraphs: 600 ms fade with a short slide, once, as they arrive.
      textRef.current?.querySelectorAll('.about-para').forEach((p, i) => {
        gsap.fromTo(p,
          { opacity: 0, y: MOTION.revealDistance },
          { opacity: 1, y: 0, duration: MOTION.dur.reveal, ease, delay: i * MOTION.stagger,
            scrollTrigger: { trigger: p, start: MOTION.scrollStart, once: true } }
        )
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section ref={sectionRef} id="philosophy" className="section-pad relative">
      {/* The portrait opens the page in the header frame (about/page.tsx). */}
      <div className="lg:grid lg:grid-cols-12">
        <div className="lg:col-span-7 lg:col-start-6 flex flex-col justify-center" ref={textRef}>
          <p className="eyebrow mb-8">The Photographer · Philosophy</p>

          <h2 className="font-serif text-[clamp(2.4rem,5vw,5rem)] text-fg leading-[1.05]" style={{ fontWeight: 400 }}>
            Light, craft,
            <br />
            and intention.
          </h2>

          <div className="flex flex-col gap-6 mt-8">
            {philosophy.map((text, i) => (
              <p key={i} className="about-para font-sans text-body-sm leading-[1.85] text-muted opacity-0">
                {text}
              </p>
            ))}
          </div>

          <div className="mt-10 pt-10 border-t border-line">
            <p className="font-serif text-[2.2rem] text-fg" style={{ fontWeight: 400 }}>
              Hisham Hany
            </p>
            <p className="font-sans text-label-sm uppercase text-muted mt-1">
              Commercial &amp; Fashion Photographer · Cairo, Egypt
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
