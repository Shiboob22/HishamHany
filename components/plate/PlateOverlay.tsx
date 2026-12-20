import PlateReveal from '@/components/plate/PlateReveal'

/** The label of a full-bleed plate: paper-coloured type over a scrim at the foot, clear of the credit bar. `wide`: only from md up (on a phone the frame sits above the label, not behind it). */
export default function PlateOverlay({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  return (
    <PlateReveal className={`${wide ? 'plate-over-wide' : 'plate-over plate-scrim'} pointer-events-none absolute inset-x-0 bottom-0 px-6 pb-14 pt-40 md:px-20`}>
      {children}
    </PlateReveal>
  )
}
