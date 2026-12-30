import { describe, it, expect, vi } from 'vitest'

// gallery-dimensions.json is generated at build time (and gitignored), so the
// unit run can't rely on it: pin the six covers' real pixel sizes here.
const DIMS: Record<string, [number, number]> = {
  '/images/Fashion/GLITCH%20GOODS/Glitch_club%20germany/Glitch_germany-001.jpg': [1920, 1280],
  '/images/Automotive/Seat%20ibiza/Auto_ibiza-004.JPG': [1667, 2500],
  '/images/Fashion/GLITCH%20GOODS/GLITCH%20CLUB_outdoor/Glitch_outdoor-042.jpg': [1280, 1920],
  '/images/Automotive/GLE-450/Hero_GLE450_car-004.JPG': [1080, 720],
  '/images/New%20capital/NewCapital_architecture-005.JPG': [2560, 1707],
  '/images/Clay_journalism_project/Clay_journalism-008.JPG': [2048, 1366],
}
vi.mock('@/lib/galleries', () => ({
  withDimensions: (srcs: string[]) => srcs.map((src) => {
    const [w, h] = DIMS[src] ?? [1200, 800]
    return { src, w, h }
  }),
}))

import { getChapters, getPortfolioPlates, deriveComposition, EXHIBITION_SLUGS, PORTFOLIO_PLATE_SLUGS } from '@/lib/chapters'
import { getProject } from '@/lib/projects'
import { CHAPTER } from '@/animations/tokens'

describe('the exhibition', () => {
  const chapters = getChapters()

  it('hangs six scenes, each a real project with a real case-study URL', () => {
    expect(chapters).toHaveLength(6)
    chapters.forEach((c, i) => {
      expect(getProject(c.slug)).toBeDefined()
      expect(c.href).toBe(`/work/${c.slug}`)
      expect(c.number).toBe(i + 1)
      expect(c.total).toBe(6)
    })
    expect(chapters.map((c) => c.slug)).toEqual(EXHIBITION_SLUGS)
  })

  it('only hangs sources full-bleed when they stay sharp, and alternates the rhythm', () => {
    expect(chapters.map((c) => c.composition)).toEqual(['portrait', 'hung', 'bleed', 'hung', 'portrait', 'hung'])
    chapters.filter((c) => c.composition === 'bleed').forEach((c) => expect(c.image.w).toBeGreaterThanOrEqual(2400))
    // No two neighbours share a composition.
    chapters.slice(1).forEach((c, i) => expect(c.composition).not.toBe(chapters[i].composition))
  })

  it('runs fashion, automotive, editorial, twice', () => {
    expect(chapters.map((c) => c.category)).toEqual(['Fashion', 'Automotive', 'Editorial', 'Fashion', 'Automotive', 'Editorial'])
  })

  it('describes every photograph — no empty or generic alt text', () => {
    chapters.forEach((c) => {
      expect(c.image.alt.length).toBeGreaterThan(30)
      expect(c.image.alt.toLowerCase()).not.toContain('image of')
    })
  })

  it('never shows the hero photograph twice: SEAT hangs a different frame, and covers that differ skip the morph', () => {
    const seat = getProject('seat-ibiza-dealer-campaign')!
    chapters.forEach((c) => expect(c.image.src).not.toBe(seat.image))
    chapters.forEach((c) => expect(c.morph).toBe(c.image.src === getProject(c.slug)!.image))
  })

  it('shows a client only when there is a real one', () => {
    const seat = chapters.find((c) => c.slug === 'seat-ibiza-dealer-campaign')!
    expect(seat.client).toBeUndefined()
    const mercedes = chapters.find((c) => c.slug === 'mercedes-benz-gle-450-detail-study')!
    expect(mercedes).toMatchObject({ client: 'El Koptan' })
  })

  it('gives full-bleed scenes the longest hold', () => {
    chapters.forEach((c) => expect(c.hold).toBe(CHAPTER.hold[c.composition]))
  })
})

describe('deriveComposition', () => {
  it('reads the real pixel size, not the registry’s declared aspect', () => {
    expect(deriveComposition(2560, 3840)).toBe('portrait')
    expect(deriveComposition(1920, 1920)).toBe('hung')
    expect(deriveComposition(1080, 720)).toBe('hung')
    expect(deriveComposition(3840, 2560)).toBe('bleed')
  })
})

describe('the portfolio button’s thumbnails', () => {
  it('are five real covers, none already hanging in the exhibition above', () => {
    expect(getPortfolioPlates()).toHaveLength(5)
    expect(PORTFOLIO_PLATE_SLUGS.filter((s) => EXHIBITION_SLUGS.includes(s))).toEqual([])
  })

  it('and the exhibition only show work the portfolio grid lists', () => {
    for (const s of [...PORTFOLIO_PLATE_SLUGS, ...EXHIBITION_SLUGS]) expect(getProject(s)?.archived, s).toBeUndefined()
  })
})
