import { LENS } from '@/lib/motion'

/** 0–1 progress of one beat, eased in and out. */
export function beat(p: number, [from, to]: readonly [number, number]): number {
  const t = Math.min(1, Math.max(0, (p - from) / (to - from)))
  return t * t * (3 - 2 * t)
}

/**
 * The iris, in lens units (the open aperture is about 1). Each blade is an
 * annulus sector swung about a pivot on the bore; the hole is what every
 * blade's inner circle leaves clear. `outer` is the least that shows no slits
 * between shut blades.
 */
export const BLADE = { pivot: 1.05, inner: 1.02, outer: 1.6, from: -0.12, to: 1.75, swing: 1.06 } as const

/** Blade rotation about its pivot, radians. 0 is fully open. */
export const bladeAngle = (open: number) => BLADE.swing * (1 - open)

/** Distance from the lens axis to the nearest blade edge in direction `angle`. */
export function apertureRadius(open: number, angle: number): number {
  const swing = bladeAngle(open)
  // Centre of a blade's inner circle once the blade has swung about its pivot.
  const x = BLADE.pivot * (1 - Math.cos(swing))
  const y = -BLADE.pivot * Math.sin(swing)
  const off = Math.hypot(x, y)
  if (off >= BLADE.inner) return 0
  let min = Infinity
  for (let i = 0; i < LENS.blades; i++) {
    const along = off * Math.cos(angle - (i / LENS.blades) * Math.PI * 2 - Math.atan2(y, x))
    min = Math.min(min, along + Math.sqrt(BLADE.inner ** 2 - off ** 2 + along ** 2))
  }
  return min
}

/** The same hole as a CSS polygon around (x, y); `unit` is px per lens unit. */
export function irisClip(open: number, x: number, y: number, unit: number): string {
  const steps = LENS.blades * 12
  const points = Array.from({ length: steps }, (_, i) => {
    const a = (i / steps) * Math.PI * 2
    const r = apertureRadius(open, a) * unit
    return `${(x + Math.cos(a) * r).toFixed(1)}px ${(y - Math.sin(a) * r).toFixed(1)}px`
  })
  return `polygon(${points.join(',')})`
}
