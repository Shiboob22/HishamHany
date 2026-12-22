interface PageHeaderProps {
  eyebrow: string
  /** Main display line (uppercase serif). */
  title: string
  /** Italic accent line under the title. */
  accent?: string
  /** Optional lead paragraph under the headline. */
  lead?: string
  /**
   * Optional frame beside the headline, with static corner marks.
   */
  frame?: React.ReactNode
  /** Caption under the frame, eyebrow style. */
  frameCaption?: string
}

/**
 * Shared route headline: eyebrow, display title with an italic accent line,
 * optional reading-measure lead, optional frame. Arrival is the page's own
 * 600 ms fade (app/template.tsx); nothing here animates.
 */
export default function PageHeader({ eyebrow, title, accent, lead, frame, frameCaption }: PageHeaderProps) {
  const titleBlock = (
    <>
      <p className="eyebrow mb-5">{eyebrow}</p>
      {/* Below md, size by width: PRODUCTIONS runs ~7x its font size, so 12vw
          keeps the longest title inside the column down to a 320px phone. */}
      <h1
        className="font-serif uppercase text-fg leading-[0.9] tracking-tight text-[length:12vw] md:text-display-lg"
        style={{ fontWeight: 400 }}
      >
        {title}
      </h1>
    </>
  )
  const rest = (
    <>
      {accent && (
        <p className="font-serif italic text-accent leading-[0.95] text-display" style={{ fontWeight: 300 }}>
          {accent}
        </p>
      )}
      {lead && (
        <p className="font-sans text-body md:text-body-lg text-muted mt-10 max-w-measure">{lead}</p>
      )}
    </>
  )

  if (!frame) {
    return <div className="px-6 md:px-12 pt-36 pb-16">{titleBlock}{rest}</div>
  }

  // The display title keeps the full measure (long words like PRODUCTIONS
  // clip in a narrower column); the frame sits beside the accent and lead.
  return (
    <div className="px-6 md:px-12 pt-36 pb-16 grid grid-cols-1 md:grid-cols-12 gap-x-8 gap-y-12 md:items-start">
      <div className="md:col-span-12">{titleBlock}</div>
      <div className="md:col-span-7 -mt-12">{rest}</div>
      <figure className="md:col-span-4 md:col-start-9 m-0">
        <div className="relative text-fg/50">
          {frame}
          <span aria-hidden="true" className="frame-marks" />
        </div>
        {frameCaption && <figcaption className="eyebrow mt-5">{frameCaption}</figcaption>}
      </figure>
    </div>
  )
}
