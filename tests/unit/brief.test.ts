import { describe, it, expect } from 'vitest'
import { BRIEF_MAX, parseBrief } from '@/lib/brief-shared'

describe('parseBrief', () => {
  it('reads a stored slug list', () => {
    expect(parseBrief('["seat-ibiza","glide"]')).toEqual(['seat-ibiza', 'glide'])
  })
  it.each([null, '', '{not json', '{"a":1}', '"x"'])('returns empty for %s', (raw) => {
    expect(parseBrief(raw)).toEqual([])
  })
  it('drops non-strings, bad shapes and duplicates', () => {
    expect(parseBrief(JSON.stringify(['ok', 'ok', 3, null, 'Has Space', '../x', '']))).toEqual(['ok'])
  })
  it('caps the list', () => {
    const many = Array.from({ length: BRIEF_MAX + 5 }, (_, i) => `s-${i}`)
    expect(parseBrief(JSON.stringify(many))).toHaveLength(BRIEF_MAX)
  })
})
