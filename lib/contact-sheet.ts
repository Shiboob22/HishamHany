/** One photo's window in the services contact sheet, px. `open` runs 0–1. */
export interface SheetWindow { x: number; v: number; open: number }

/** Share of each step spent moving; the rest holds the open photo still. */
const TRAVEL = 0.65

/** Window widths with photo `k` open. k = -1 is the resting row of equal strips. */
function widthsAt(k: number, photos: number[], room: number) {
  const n = photos.length
  if (k < 0) return photos.map((w) => Math.min(w, room / n))
  const strip = (room - photos[k]) / (n - 1)
  return photos.map((w, i) => (i === k ? w : Math.min(w, strip)))
}

/**
 * The contact sheet at scroll progress `p` (0–1): equal strips, then each photo
 * opens to its full width in turn while the others narrow to make room.
 */
export function sheetLayout(p: number, photos: number[], rowWidth: number, gap: number) {
  const n = photos.length
  const room = rowWidth - gap * (n - 1)
  const t = Math.min(Math.max(p, 0), 1) * n
  const step = Math.min(Math.floor(t), n - 1) // opening photo `step`
  const f = Math.min((t - step) / TRAVEL, 1)
  const e = f * f * (3 - 2 * f)
  const mix = (a: number, b: number) => a + (b - a) * e

  const from = widthsAt(step - 1, photos, room)
  const to = widthsAt(step, photos, room)
  let x = 0
  const windows: SheetWindow[] = photos.map((_, i) => {
    const v = mix(from[i], to[i])
    const open = mix(step === 0 || i === step - 1 ? 1 : 0, i === step ? 1 : 0)
    const win = { x, v, open }
    x += v + gap
    return win
  })
  return windows
}
