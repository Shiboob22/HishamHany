import { describe, it, expect } from 'vitest'
import { act, render } from '@testing-library/react'
import ScrollProgress from '@/components/ScrollProgress'
import { CHAPTER_EVENT } from '@/hooks/useChapterScroll'

const enterScene = (index: number) =>
  act(() => {
    window.dispatchEvent(new CustomEvent(CHAPTER_EVENT, { detail: { index, total: 6 } }))
  })

describe('ScrollProgress', () => {
  it('is only the bar outside the home chapters', () => {
    const { container } = render(<ScrollProgress />)
    expect(container.querySelector('.scroll-progress-track')).toBeInTheDocument()
    expect(container.textContent).toBe('')
  })

  it('counts the scene while a chapter holds the stage, then leaves', () => {
    const { container } = render(<ScrollProgress />)
    enterScene(2)
    expect(container.textContent).toBe('03/ 06')
    enterScene(-1)
    expect(container.textContent).toBe('')
  })
})
