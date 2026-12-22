import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import PageHeader from '@/components/PageHeader'

describe('PageHeader', () => {
  it('renders the eyebrow, one h1, the accent and the lead', () => {
    render(<PageHeader eyebrow="E" title="Title" accent="Accent" lead="Lead copy" />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Title')
    expect(screen.getByText('E')).toBeInTheDocument()
    expect(screen.getByText('Accent')).toBeInTheDocument()
    expect(screen.getByText('Lead copy')).toBeInTheDocument()
  })

  it('renders no figure without a frame, and a captioned one with it', () => {
    const { container, rerender } = render(<PageHeader eyebrow="E" title="T" />)
    expect(container.querySelector('figure')).toBeNull()
    rerender(<PageHeader eyebrow="E" title="T" frame={<span>f</span>} frameCaption="Your frame" />)
    expect(container.querySelector('figure')).not.toBeNull()
    expect(screen.getByText('Your frame')).toBeInTheDocument()
  })
})
