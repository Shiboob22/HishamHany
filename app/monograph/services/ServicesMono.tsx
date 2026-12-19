'use client'

import { useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import type { Service, workflow as Workflow } from '@/lib/services'
import { useScene, gsap } from '../scene'

const ROMAN = ['I', 'II', 'III', 'IV', 'V']

export default function ServicesMono({
  services,
  workflow,
}: {
  services: (Service & { cover: string })[]
  workflow: typeof Workflow
}) {
  const root = useRef<HTMLDivElement>(null)

  useScene(root, () => {
    gsap.utils.toArray<HTMLElement>('.mg-svc').forEach((el) => {
      gsap.fromTo(el.querySelector('.mg-svc-plate img'), { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } })
      gsap.fromTo(el.querySelectorAll('.mg-svc-list li'), { opacity: 0, x: 20 }, { opacity: 1, x: 0, stagger: 0.2, ease: 'none', scrollTrigger: { trigger: el, start: 'top 60%', end: 'center 45%', scrub: true } })
    })
    // Workflow: a printer's progress line fills while steps tick off.
    gsap.timeline({ scrollTrigger: { trigger: '.mg-flow', start: 'top top', end: '+=160%', scrub: 1, pin: true } })
      .fromTo('.mg-flow-line i', { scaleX: 0 }, { scaleX: 1, ease: 'none' }, 0)
      .fromTo('.mg-flow-step', { opacity: 0.18 }, { opacity: 1, stagger: 0.14, ease: 'none' }, 0)
  })

  return (
    <div ref={root} className="mg-paper">
      <header className="mg-svc-head" data-chapter="Productions">
        <p className="mg-eyebrow">Productions</p>
        <h1>
          Five ways <em>to commission.</em>
        </h1>
      </header>

      {services.map((s, i) => (
        <section key={s.slug} className="mg-svc">
          <span className="mg-svc-num" aria-hidden>
            {ROMAN[i]}
          </span>
          <div className="mg-svc-body">
            <p className="mg-eyebrow">{s.eyebrow}</p>
            <h2>{s.title}</h2>
            <p>{s.description}</p>
            <p className="mg-svc-ideal">
              <b>Ideal for</b> {s.idealFor}
            </p>
            <ul className="mg-svc-list">
              {s.deliverables.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
            <p className="mg-svc-price">Investment — on request</p>
          </div>
          <div className="mg-svc-plate">
            <Image src={s.cover} alt="" fill sizes="(max-width: 768px) 90vw, 30vw" />
          </div>
        </section>
      ))}

      <section className="mg-flow" data-chapter="Method">
        <p className="mg-eyebrow">Method — shared by every production</p>
        <div className="mg-flow-line">
          <i />
        </div>
        <ol>
          {workflow.map((w) => (
            <li key={w.num} className="mg-flow-step">
              <span>{w.num}</span>
              <h3>{w.title}</h3>
              <p>{w.body}</p>
            </li>
          ))}
        </ol>
        <Link href="/monograph/contact" className="mg-btn">
          Start with a conversation →
        </Link>
      </section>
    </div>
  )
}
