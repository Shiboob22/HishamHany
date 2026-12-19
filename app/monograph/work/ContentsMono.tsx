'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import type { Project } from '@/lib/projects'
import { useScene, gsap, ScrollTrigger } from '../scene'

export default function ContentsMono({ projects }: { projects: Project[] }) {
  const root = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  useScene(root, () => {
    gsap.fromTo('.mg-contents-title', { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.1, ease: 'power3.out' })
    // The row crossing the reading line chooses the plate.
    gsap.utils.toArray<HTMLElement>('.mg-toc-row').forEach((row, i) => {
      ScrollTrigger.create({ trigger: row, start: 'top 55%', end: 'bottom 55%', onToggle: (s) => s.isActive && setActive(i) })
    })
  })

  return (
    <div ref={root} className="mg-paper">
      <section className="mg-contents" data-chapter="Contents">
        <header className="mg-contents-head">
          <p className="mg-eyebrow">Contents</p>
          <h1 className="mg-contents-title">
            {projects.length} chapters, <em>one practice.</em>
          </h1>
        </header>
        <div className="mg-contents-grid">
          <ol className="mg-toc">
            {projects.map((p, i) => (
              <li key={p.slug} className={`mg-toc-row${i === active ? ' is-active' : ''}`}>
                <Link href={`/monograph/work/${p.slug}`} onMouseEnter={() => setActive(i)}>
                  <span className="mg-toc-no">{String(i + 1).padStart(2, '0')}</span>
                  <span className="mg-toc-name">
                    {p.title} <em>{p.subtitle}</em>
                  </span>
                  <span className="mg-toc-dots" aria-hidden />
                  <span className="mg-toc-meta">
                    {p.category} · {p.year}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
          <div className="mg-contents-plate" aria-hidden>
            {projects.map((p, i) => (
              <div key={p.slug} className={`mg-contents-img${i === active ? ' is-active' : ''}`}>
                <Image src={p.image} alt="" fill sizes="(max-width: 768px) 100vw, 40vw" />
              </div>
            ))}
            <span className="mg-plate-no">
              Plate {String(active + 1).padStart(2, '0')} — {projects[active].client}
            </span>
          </div>
        </div>
      </section>
    </div>
  )
}
