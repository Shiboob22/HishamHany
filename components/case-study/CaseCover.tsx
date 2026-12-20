'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'
import BriefToggle from '@/components/plate/BriefToggle'
import type { Project } from '@/lib/projects'
import { morphTransitionName, signalMorphTargetReady } from '@/lib/view-transitions'

/**
 * Case-study cover, Route A: the title sits on paper above the frame and the
 * photograph carries no type. The frame is also the portfolio thumbnail's morph
 * target (see lib/view-transitions.ts): the name is set imperatively so it is
 * inert whenever no transition is in flight. The LCP image of the page.
 */
export default function CaseCover({ project }: { project: Project }) {
  const frameRef = useRef<HTMLDivElement>(null)
  const name = [project.title, project.subtitle].filter(Boolean).join(' ')

  useEffect(() => {
    const el = frameRef.current
    if (!el) return
    el.style.setProperty('view-transition-name', morphTransitionName(project.slug))
    const raf = requestAnimationFrame(() => signalMorphTargetReady())
    return () => {
      cancelAnimationFrame(raf)
      el.style.removeProperty('view-transition-name')
    }
  }, [project.slug])

  return (
    <section className="plate-enter px-6 md:px-20 pt-32 md:pt-40 pb-16">
      <p className="font-sans text-label-sm uppercase text-muted">
        {project.category} · {project.year}
        {project.location ? ` · ${project.location}` : ''}
      </p>
      <h1
        className="mt-6 font-serif uppercase text-fg leading-[0.9] tracking-tight text-[clamp(2.25rem,8vw,8rem)]"
        style={{ fontWeight: 400 }}
      >
        {project.title}
      </h1>
      {project.subtitle && (
        <p className="mt-2 font-serif italic text-fg/80 text-[clamp(1.25rem,3vw,2.5rem)] leading-[1.05]" style={{ fontWeight: 300 }}>
          {project.subtitle}
        </p>
      )}
      <figure className="mt-12">
        <div ref={frameRef} className="plate-frame h-[72svh] w-full">
          <Image
            src={project.image}
            alt={`${name}, ${project.category.toLowerCase()} photography for ${project.client}`}
            fill
            priority
            sizes="100vw"
            quality={90}
            className="object-contain object-center"
          />
        </div>
        <figcaption className="mt-4 flex flex-wrap items-baseline gap-x-6 gap-y-3 font-sans text-label-sm uppercase text-muted">
          <span>{name} · {project.year}</span>
          <BriefToggle slug={project.slug} name={name} />
        </figcaption>
      </figure>
    </section>
  )
}
