import { describe, it, expect } from 'vitest'
import { sheetLayout } from '@/lib/contact-sheet'

const photos = [600, 900, 900, 900, 400]
const at = (p: number) => sheetLayout(p, photos, 1344, 12)
const right = (l: ReturnType<typeof at>) => l[4].x + l[4].v

describe('sheetLayout', () => {
  it('rests as equal strips', () => {
    const windows = at(0)
    for (const w of windows) expect(w.v).toBeCloseTo((1344 - 48) / 5)
    expect(windows.every((w) => w.open === 1)).toBe(true)
  })

  it('opens each photo to its full width in turn', () => {
    photos.forEach((w, i) => {
      const windows = at((i + 0.9) / 5)
      expect(windows[i].v).toBeCloseTo(w)
      expect(windows.map((s) => s.open)).toEqual(photos.map((_, j) => (j === i ? 1 : 0)))
    })
    expect(at(1)[4].v).toBeCloseTo(400)
  })

  it('always fills the row, and never jumps between steps', () => {
    let last = at(0)
    for (let p = 0; p <= 1; p += 0.002) {
      const now = at(p)
      expect(right(now)).toBeCloseTo(1344)
      now.forEach((w, i) => expect(Math.abs(w.v - last[i].v)).toBeLessThan(20))
      last = now
    }
  })

  it('never shows a window wider than its photo on a wide, short screen', () => {
    for (const p of [0, 0.3, 1]) {
      sheetLayout(p, photos, 5000, 12).forEach((w, i) => expect(w.v).toBeLessThanOrEqual(photos[i]))
    }
  })
})
