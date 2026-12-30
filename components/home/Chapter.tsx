import Image from 'next/image'
import type { CSSProperties } from 'react'
import Viewfinder from '@/components/Viewfinder'
import type { ChapterData } from '@/lib/chapters'
import { CHAPTER } from '@/lib/motion'

/**
 * One scene of the exhibition. Pure markup — fully legible as rendered
 * (no JS, reduced motion, phones); useChapterScroll adds the motion on top.
 *
 * The title's anchor stretches over the whole stage (`.stretched-link`), so
 * the scene is one link and one tab stop. Its ::after resolves against the
 * nearest positioned/transformed ancestor — `.scene-recede`, which spans the
 * stage — so nothing between the two may be positioned.
 */
export default function Chapter({ chapter, eager = false }: { chapter: ChapterData; eager?: boolean }) {
  const { slug, composition } = chapter
  const titleId = `chapter-${slug}-title`
  const ratio = chapter.image.w / chapter.image.h
  const bleed = composition === 'bleed'
  const tall = composition === 'portrait'
  // A landscape photo beside its copy needs a landscape screen; on a portrait
  // one, tablets included, they stack so the photo keeps the width.
  const stage = tall ? 'md:min-h-[100svh]' : 'md:landscape:min-h-[100svh]'

  return (
    <li
      className="chapter list-none"
      id={`chapter-${slug}`}
      data-composition={composition}
      style={{ '--hold': `${chapter.hold}lvh` } as CSSProperties}
    >
      <article aria-labelledby={titleId} data-scene="chapter" className={`chapter-stage stage-scope relative ${stage}`}>
        <div className={`scene-recede relative h-full w-full ${stage} ${bleed ? 'flex flex-col justify-center' : ''}`}>
          {bleed ? (
            <BleedScene chapter={chapter} titleId={titleId} eager={eager} />
          ) : (
            <div
              className={`flex h-full flex-col justify-center gap-stack px-gutter py-section-sm ${stage} ${
                tall
                  ? `md:items-center md:gap-[6vw] ${chapter.side === 'right' ? 'md:flex-row-reverse' : 'md:flex-row'}`
                  : `md:landscape:items-center md:landscape:gap-[6vw] ${chapter.side === 'right' ? 'md:landscape:flex-row-reverse' : 'md:landscape:flex-row'}`
              }`}
            >
              <figure
                className={`chapter-plate relative aspect-[var(--plate-ratio)] w-[var(--plate-phone)] shrink-0 self-center md:aspect-[var(--ratio)] ${
                  tall ? 'md:w-[var(--plate-w)]' : 'md:w-[var(--plate-stack)] md:landscape:w-[var(--plate-w)]'
                }`}
                data-composition={composition}
                data-morph-source={chapter.morph ? slug : undefined}
                style={{
                  // Phones: full width, capped by height so plate and copy fit one
                  // stage. From md: the shared eye-line (hung) or the tall plate.
                  '--ratio': ratio.toFixed(4),
                  '--plate-ratio': phoneRatio(ratio),
                  '--plate-phone': `min(100%, calc(${CHAPTER.phoneHeight}svh * ${phoneRatio(ratio)}))`,
                  '--plate-stack': `min(100%, calc(${CHAPTER.hangHeight}svh * ${ratio.toFixed(4)}))`,
                  '--plate-w': composition === 'portrait'
                    ? `min(46vw, calc(${CHAPTER.portraitHeight}svh * ${ratio.toFixed(4)}))`
                    : `min(${CHAPTER.hangMaxWidth}vw, calc(${CHAPTER.hangHeight}svh * ${ratio.toFixed(4)}))`,
                  // Dense screens: never stretch a source past ~1.25× its pixels.
                  '--plate-max': `${Math.round((chapter.image.w / 2) * 1.25)}px`,
                } as CSSProperties}
              >
                <PlateImage chapter={chapter} eager={eager} />
                {composition === 'hung' && <Viewfinder className="chapter-brackets" />}
              </figure>
              <ChapterCopy chapter={chapter} titleId={titleId} />
            </div>
          )}
          <div className="scene-dim absolute inset-0 bg-ink opacity-0 pointer-events-none" aria-hidden="true" />
        </div>
      </article>
    </li>
  )
}

/** Phones trim a landscape's sides so the photo, not the ground, fills the screen. */
const phoneRatio = (ratio: number) => Math.min(ratio, CHAPTER.phoneRatio).toFixed(4)

function BleedScene({ chapter, titleId, eager }: { chapter: ChapterData; titleId: string; eager: boolean }) {
  const top = chapter.copyZone === 'top-left'
  return (
    <>
      {/* Portrait screens: a full-width plate with the copy below — a landscape
          cropped to the whole screen would show only a sliver of it. Landscape
          screens from md: the plate fills the stage. */}
      <figure
        className="chapter-plate relative w-full md:landscape:absolute md:landscape:inset-0"
        data-composition="bleed"
        data-morph-source={chapter.morph ? chapter.slug : undefined}
        style={{ '--ratio': (chapter.image.w / chapter.image.h).toFixed(4), '--plate-ratio': phoneRatio(chapter.image.w / chapter.image.h) } as CSSProperties}
      >
        <div className="aspect-[var(--plate-ratio)] md:aspect-[var(--ratio)] md:landscape:hidden" aria-hidden="true" />
        <PlateImage chapter={chapter} eager={eager} />
      </figure>
      {/* Static scrim under the copy's zone — chosen per photograph. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none hidden md:landscape:block"
        style={{
          background: top
            ? 'linear-gradient(165deg, rgb(var(--ink-rgb) / 0.8) 0%, rgb(var(--ink-rgb) / 0.45) 32%, rgb(var(--ink-rgb) / 0) 60%)'
            : 'linear-gradient(15deg, rgb(var(--ink-rgb) / 0.82) 0%, rgb(var(--ink-rgb) / 0.45) 34%, rgb(var(--ink-rgb) / 0) 62%)',
        }}
      />
      {/* isolate: paints above the absolute plate without becoming the stretched link's box. */}
      <div className={`isolate flex flex-col px-gutter pt-stack pb-section-sm md:landscape:h-full md:landscape:min-h-[100svh] ${top ? 'md:landscape:justify-start md:landscape:pt-[max(7.5rem,16svh)]' : 'md:landscape:justify-end'}`}>
        <ChapterCopy chapter={chapter} titleId={titleId} large />
      </div>
    </>
  )
}

function PlateImage({ chapter, eager }: { chapter: ChapterData; eager: boolean }) {
  return (
    // A quiet surface holds the frame until the photograph decodes — never an empty box.
    <div className="plate-clip absolute inset-0 overflow-hidden bg-paper/[0.04]">
      <Image
        src={chapter.image.src}
        alt={chapter.image.alt}
        fill
        sizes={chapter.sizes}
        quality={90}
        loading={eager ? 'eager' : 'lazy'}
        className="plate-img object-cover object-center"
      />
    </div>
  )
}

function ChapterCopy({ chapter, titleId, large = false }: { chapter: ChapterData; titleId: string; large?: boolean }) {
  return (
    <div className={`chapter-copy text-paper ${large ? 'max-w-[34rem] md:max-w-[60rem]' : 'max-w-[34rem]'}`}>
      <h3 id={titleId} className={`normal-case font-serif ${large ? 'text-[length:13vw] md:text-display-lg' : 'text-display'}`} style={{ letterSpacing: '-0.03em', lineHeight: 0.92 }}>
        <a
          href={chapter.href}
          className="stretched-link"
          // Titles repeat across a client's projects: the subtitle makes the
          // link's purpose unambiguous to assistive tech.
          aria-label={chapter.subtitle ? `${chapter.title}, ${chapter.subtitle}` : undefined}
          data-cursor="View"
          data-morph-slug={chapter.morph ? chapter.slug : undefined}
        >
          <span className="chapter-mask block overflow-hidden pb-[0.06em]">
            <span className="chapter-line block">{chapter.title}</span>
          </span>
        </a>
      </h3>
      {chapter.subtitle && (
        <p className="chapter-fade mt-3 font-serif italic text-display-sm text-paper/80" style={{ lineHeight: 1.1 }}>
          {chapter.subtitle}
        </p>
      )}
      <dl className="chapter-fade mt-6 flex flex-wrap gap-x-8 gap-y-1 font-sans text-body-sm text-paper/70">
        <div>
          <dt className="sr-only">Discipline</dt>
          <dd>{chapter.category}</dd>
        </div>
        {chapter.client && (
          <div>
            <dt className="sr-only">Client</dt>
            <dd>{chapter.client}</dd>
          </div>
        )}
        <div>
          <dt className="sr-only">Year</dt>
          <dd>{chapter.year}</dd>
        </div>
      </dl>
      <span aria-hidden="true" className="chapter-fade chapter-cta mt-8 inline-flex items-center gap-4 font-sans text-body-sm text-paper">
        View project
        <span className="chapter-cta-rule block h-px w-16 bg-paper/40" />
      </span>
    </div>
  )
}
