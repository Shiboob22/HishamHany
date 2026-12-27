import { describe, it, expect } from 'vitest'
import { projects } from '@/lib/projects'
import { getColorGroups, getGallery } from '@/lib/galleries'
import { scenes, sceneImages } from '@/lib/scenes'

describe('scroll scenes', () => {
  it.each(projects.map((p) => [p.slug, p] as const))('%s opens with every photo picked for it', (slug, p) => {
    const scene = scenes[slug]
    const gallery = p.editorial?.sequence?.length ? p.editorial.sequence : getGallery(p.image)
    const pool = [...gallery.filter((src) => src !== p.image), ...(p.colorized ? getColorGroups(p.image).flatMap((g) => g.images) : [])]
    const images = sceneImages(scene, pool)
    expect(images).toHaveLength(scene.frames.length)
    expect(new Set(images).size).toBe(images.length)
    if (scene.kind === 'push') expect(scene.through).toHaveLength(scene.frames.length)
  })
})

describe('phone covers', () => {
  it('keeps both SEAT headlights (16% to 86% of the photo) in the cover', () => {
    const [from, to] = scenes['seat-ibiza-dealer-campaign'].coverSpan!
    expect(from).toBeLessThan(16)
    expect(to).toBeGreaterThan(86)
  })
})
