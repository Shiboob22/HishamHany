import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('gsap', () => ({ gsap: { registerPlugin: vi.fn(), matchMedia: () => ({ add: vi.fn(), revert: vi.fn() }) } }))
vi.mock('gsap/ScrollTrigger', () => ({ ScrollTrigger: {} }))
vi.mock('gsap/CustomEase', () => ({ CustomEase: { get: vi.fn(), create: vi.fn() } }))

import PortfolioCta from '@/components/home/PortfolioCta'

const plates = [1, 2, 3, 4, 5].map((n) => ({ src: `/images/${n}.jpg`, w: 1200, h: 800 }))

describe('PortfolioCta', () => {
  it('is one link to the portfolio, named by its button and holding every thumbnail', () => {
    render(<PortfolioCta plates={plates} />)
    expect(screen.getByRole('heading', { level: 2, name: 'Portfolio' })).toBeInTheDocument()
    const link = screen.getByRole('link', { name: 'View the portfolio' })
    expect(link).toHaveAttribute('href', '/portfolio')
    expect(link.querySelectorAll('img')).toHaveLength(plates.length)
  })
})
