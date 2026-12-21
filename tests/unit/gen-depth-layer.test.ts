import { describe, it, expect } from 'vitest'
import { nearestRatio, slug } from '../../scripts/gen-depth-layer.mjs'

describe('nearestRatio', () => {
  it('matches exact and near ratios', () => {
    expect(nearestRatio(1920, 1080)).toBe('16:9')
    expect(nearestRatio(6000, 4000)).toBe('3:2')
    expect(nearestRatio(1080, 1350)).toBe('4:5')
    expect(nearestRatio(1000, 1000)).toBe('1:1')
    expect(nearestRatio(3000, 1000)).toBe('21:9')
  })
})

describe('slug', () => {
  it('makes safe file names', () => {
    expect(slug('Foreground: the Car!')).toBe('foreground-the-car')
  })
})
