import PlateReveal from '@/components/plate/PlateReveal'

/** The label of a full-bleed plate: paper-coloured type over a scrim at the foot, clear of the credit bar. */
export default function PlateOverlay({ children }: { children: React.ReactNode }) {
  return (
    <PlateReveal className="plate-over plate-scrim pointer-events-none absolute inset-x-0 bottom-0 px-6 pb-14 pt-40 md:px-20">
      {children}
    </PlateReveal>
  )
}
