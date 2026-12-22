import Link from 'next/link'
import { projects } from '@/lib/projects'

/** Every project, one line each, as plain links: the index that jumps to any plate. */
export default function PlateIndex() {
  return (
    <section id="index" aria-labelledby="index-title" className="px-6 md:px-20 py-28">
      <div className="mb-12 flex items-baseline justify-between gap-8">
        <h2 id="index-title" className="font-serif text-display text-fg" style={{ fontWeight: 400 }}>
          Index
        </h2>
        <p className="font-sans text-label-sm uppercase text-muted">{projects.length} projects</p>
      </div>
      <ol className="border-t border-line">
        {projects.map((p) => (
          <li key={p.slug} className="border-b border-line">
            <Link href={`/work/${p.slug}`} className="grid grid-cols-12 items-baseline gap-x-6 gap-y-1 py-5 hover:text-accent">
              <span className="col-span-12 md:col-span-7 font-serif text-display-sm" style={{ fontWeight: 400 }}>
                {p.title}
                {p.subtitle ? <span className="text-fg/70"> {p.subtitle}</span> : null}
              </span>
              <span className="col-span-8 md:col-span-3 font-sans text-label-sm uppercase text-muted">{p.category}</span>
              <span className="col-span-4 md:col-span-2 md:text-right font-sans text-label-sm uppercase text-muted">{p.year}</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}
