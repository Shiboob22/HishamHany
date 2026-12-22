import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { LENS, MQ } from '@/animations/tokens'
import { BLADE, apertureRadius, beat, bladeAngle, irisClip } from '@/lib/lens'

const circle = Array.from({ length: 180 }, (_, i) => (i / 180) * Math.PI * 2)

/** Is the point covered by at least one blade (the geometry lens-scene draws)? */
function covered(open: number, r: number, angle: number) {
  const swing = bladeAngle(open)
  return Array.from({ length: LENS.blades }).some((_, i) => {
    const t = angle - (i / LENS.blades) * Math.PI * 2
    const x = r * Math.cos(t) - BLADE.pivot
    const y = r * Math.sin(t)
    const bx = x * Math.cos(swing) + y * Math.sin(swing) + BLADE.pivot
    const by = y * Math.cos(swing) - x * Math.sin(swing)
    const radius = Math.hypot(bx, by)
    let a = Math.atan2(by, bx)
    if (a < BLADE.from) a += Math.PI * 2
    return radius >= BLADE.inner && radius <= BLADE.outer && a <= BLADE.to
  })
}

describe('lens iris', () => {
  it('is light-tight when shut and clears the bore when open', () => {
    for (const a of circle) {
      expect(apertureRadius(0, a)).toBe(0)
      expect(apertureRadius(1, a)).toBeCloseTo(BLADE.inner)
    }
  })

  it('never lets light past the blades outside the aperture', () => {
    for (const open of [0, 0.05, 0.2, 0.5, 0.8]) {
      for (const a of circle) {
        for (let r = apertureRadius(open, a) + 0.01; r < 1; r += 0.05) expect(covered(open, r, a)).toBe(true)
      }
    }
  })

  it('opens steadily', () => {
    const radii = [0, 0.1, 0.25, 0.5, 0.75, 1].map((open) => apertureRadius(open, 0.3))
    expect(radii).toEqual([...radii].sort((a, b) => a - b))
  })

  it('draws the CSS fallback around the same centre', () => {
    const shut = irisClip(0, 40, 60, 100).match(/[\d.]+px [\d.]+px/g)!
    expect(new Set(shut)).toEqual(new Set(['40.0px 60.0px']))
  })

  it('clamps each beat to its window', () => {
    expect(beat(0, LENS.iris)).toBe(0)
    expect(beat(1, LENS.iris)).toBe(1)
  })

  it('keeps the stylesheet in step with the tokens', () => {
    const css = readFileSync(join(process.cwd(), 'app/globals.css'), 'utf8')
    expect(css).toContain(`@media ${MQ.lens} {`)
    expect(css).toContain(`.lens { display: block; height: ${LENS.span}lvh; }`)
    expect(css).toContain(`.lens-mark { position: absolute; inset: ${Math.round((LENS.span - 100) * LENS.openAt)}lvh 0 0; }`)
    // Reflections are gone before the opening is wide enough to frame the photo.
    expect(LENS.glareOut[1]).toBeLessThan(LENS.iris[0] + 0.1)
  })
})
