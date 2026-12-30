'use client'

/* eslint-disable @next/next/no-img-element -- client logos are tiny SVGs; next/image adds nothing */

import type { Project } from '@/lib/projects'
import { useScrollReveal } from '@/hooks/useScrollReveal'
import FeatureSlot, { featuresFor } from '@/components/case-study/FeatureSlot'
import { FEATURE_CREDITS } from '@/components/case-study/features'

/**
 * Swiss-grid fact sheet under the cover: the production facts in a single
 * hairline-ruled row set. Data-driven feature slots (3D client marques)
 * render alongside the client credit.
 */
export default function CaseMeta({ project }: { project: Project }) {
  const revealRef = useScrollReveal<HTMLDListElement>({ distance: 0 }) // small facts: fade, no travel
  const metaFeatures = featuresFor(project.editorial?.features, 'meta')

  const facts: { label: string; value?: string }[] = [
    { label: 'Client', value: project.client },
    { label: 'Agency', value: project.agency },
    { label: 'Year', value: project.year },
    { label: 'Location', value: project.location },
    { label: 'Scope', value: project.scope },
    { label: 'Output', value: project.output },
    { label: 'Usage', value: project.usage },
    { label: 'Duration', value: project.editorial?.duration },
    { label: 'Credits', value: project.credits },
  ]

  return (
    <section className="px-6 md:px-12 py-stack-lg border-b border-line">
      <dl ref={revealRef} className="grid grid-cols-2 md:grid-cols-12 gap-x-8 gap-y-10">
        {facts
          .filter((f): f is { label: string; value: string } => Boolean(f.value))
          .map(({ label, value }) => (
            <div key={label} className="meta-cell md:col-span-2">
              <dt className="eyebrow">{label}</dt>
              <dd className="font-sans text-body-sm text-fg/85 mt-2 leading-relaxed">{value}</dd>
            </div>
          ))}

        {(project.clientLogo || metaFeatures.length > 0) && (
          <div className="meta-cell md:col-span-2">
            <dt className="sr-only">Client logo</dt>
            <dd className="flex items-center gap-5">
              {project.clientLogo && (
                <img
                  src={project.clientLogo}
                  alt={`${project.client} logo`}
                  className="client-logo h-10 w-auto opacity-60"
                />
              )}
              {metaFeatures.map((key) => (
                <FeatureSlot key={key} featureKey={key} />
              ))}
            </dd>
          </div>
        )}
      </dl>
      {metaFeatures.map((key) => {
        const { title, author, source } = FEATURE_CREDITS[key]
        return (
          <p key={key} className="mt-10 font-sans text-xs text-muted">
            3D logo adapted from{' '}
            <a href={source} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-fg">
              {title}
            </a>{' '}
            by {author},{' '}
            <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-fg">
              CC BY 4.0
            </a>
          </p>
        )
      })}
    </section>
  )
}
