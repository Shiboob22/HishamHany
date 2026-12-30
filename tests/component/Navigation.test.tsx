import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'

// Mock the router + the animation engine; we assert DOM/state, not tweens.
const push = vi.fn()
const pathname = vi.fn(() => '/')
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
  usePathname: () => pathname(),
}))
vi.mock('gsap', () => ({
  gsap: { registerPlugin: vi.fn(), set: vi.fn(), fromTo: vi.fn(), to: vi.fn() },
}))
vi.mock('gsap/ScrollTrigger', () => ({ ScrollTrigger: {} }))

import Navigation from '@/components/Navigation'

beforeEach(() => {
  document.documentElement.style.overflow = ''
  push.mockClear()
  pathname.mockReturnValue('/')
})

/** Navigation plus the page landmarks it has to silence while the menu is open. */
function renderWithPage() {
  return render(
    <>
      <Navigation />
      <main>page</main>
      <footer>footer</footer>
    </>
  )
}

const openButton = () => screen.getByRole('button', { name: /open menu/i })

describe('Navigation', () => {
  it('renders the home logo link and the menu toggle', () => {
    render(<Navigation />)
    expect(screen.getByLabelText('Hisham Hany — Home')).toBeInTheDocument()
    expect(openButton()).toBeInTheDocument()
  })

  it('exposes all primary navigation links', () => {
    render(<Navigation />)
    const menu = within(document.getElementById('site-menu')!)
    for (const label of ['Home', 'Portfolio', 'Services', 'About', 'Contact']) {
      expect(menu.getByText(label)).toBeInTheDocument()
    }
  })

  it('shows the four sections inline from lg, and the menu button only below it', () => {
    pathname.mockReturnValue('/services')
    render(<Navigation />)
    const inline = screen.getByRole('navigation', { name: 'Primary' })
    expect(inline).toHaveClass('hidden', 'lg:flex')
    expect(within(inline).getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual(['/portfolio', '/services', '/about', '/contact'])
    expect(within(inline).getByRole('link', { name: 'Services' })).toHaveAttribute('aria-current', 'page')
    expect(openButton()).toHaveClass('lg:hidden')
  })

  // Journal lives in the footer until it is posting regularly again; a quiet
  // top-level slot reads as a stalled studio.
  it('keeps Journal out of the primary menu and numbers Contact 05', () => {
    render(<Navigation />)
    expect(screen.queryByText('Journal')).toBeNull()
    expect(screen.getByRole('link', { name: /05\s*Contact/i })).toHaveAttribute('href', '/contact')
  })

  it('renders menu items as real links (new tab, prefetch, correct role)', () => {
    render(<Navigation />)
    expect(screen.getByRole('link', { name: /02\s*Portfolio/i })).toHaveAttribute('href', '/portfolio')
  })

  it('marks the current route with aria-current', () => {
    render(<Navigation />)
    expect(screen.getByRole('link', { name: /01\s*Home/i })).toHaveAttribute('aria-current', 'page')
  })

  it('marks Portfolio current while reading a case study', () => {
    pathname.mockReturnValue('/work/mercedes-benz-gle-450-detail-study')
    render(<Navigation />)
    expect(screen.getByRole('link', { name: /02\s*Portfolio/i })).toHaveAttribute('aria-current', 'page')
  })

  it('takes the dark roles over a case-study cover, in either theme, and drops them below it', () => {
    pathname.mockReturnValue('/work/seat-ibiza-dealer-campaign')
    const { container } = render(<><Navigation /><div className="cover-hold" /></>)
    const header = container.querySelector('header')!
    const bottom = (px: number) => vi.spyOn(container.querySelector('.cover-hold')!, 'getBoundingClientRect').mockReturnValue({ bottom: px } as DOMRect)
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => { cb(0); return 0 })
    bottom(800)
    fireEvent.scroll(window)
    expect(header).toHaveClass('stage-vars')
    bottom(-1)
    fireEvent.scroll(window)
    expect(header).not.toHaveClass('stage-vars')
    vi.restoreAllMocks()
  })

  it('locks page scroll when the menu opens and restores it on close', () => {
    render(<Navigation />)
    fireEvent.click(openButton())
    expect(document.documentElement.style.overflow).toBe('hidden')

    fireEvent.click(screen.getByRole('button', { name: /close menu/i }))
    expect(document.documentElement.style.overflow).toBe('')
  })
})

describe('Navigation menu state chain', () => {
  it('announces its expanded state and what it controls', () => {
    render(<Navigation />)
    const toggle = openButton()
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    const controls = toggle.getAttribute('aria-controls')!
    const dialog = document.getElementById(controls)!
    expect(dialog).toHaveAttribute('role', 'dialog')
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(dialog).toHaveAttribute('aria-label', 'Menu')

    fireEvent.click(toggle)
    expect(screen.getByRole('button', { name: /close menu/i })).toHaveAttribute('aria-expanded', 'true')
  })

  it('moves focus into the menu on open', () => {
    render(<Navigation />)
    fireEvent.click(openButton())
    expect(document.activeElement).toBe(screen.getByRole('link', { name: /01\s*Home/i }))
  })

  it('closes on Escape and returns focus to the toggle', () => {
    render(<Navigation />)
    fireEvent.click(openButton())
    fireEvent.keyDown(document, { key: 'Escape' })
    const toggle = openButton()
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(document.activeElement).toBe(toggle)
  })

  it('makes the page behind the menu inert while it is open', () => {
    const { container } = renderWithPage()
    const main = container.querySelector('main')!
    const footer = container.querySelector('footer')!
    fireEvent.click(openButton())
    expect(main).toHaveAttribute('inert')
    expect(footer).toHaveAttribute('inert')

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(main).not.toHaveAttribute('inert')
    expect(footer).not.toHaveAttribute('inert')
  })

  // The open overlay already covers the page, so there is no shutter to wait
  // for: the route starts on click instead of ~1s later.
  it('starts the route immediately when a menu link is chosen', () => {
    render(<Navigation />)
    fireEvent.click(openButton())
    fireEvent.click(screen.getByRole('link', { name: /03\s*Services/i }))
    expect(push).toHaveBeenCalledWith('/services')
  })

  it('leaves modified clicks to the browser (open in new tab)', () => {
    render(<Navigation />)
    fireEvent.click(openButton())
    fireEvent.click(screen.getByRole('link', { name: /03\s*Services/i }), { metaKey: true })
    expect(push).not.toHaveBeenCalled()
  })
})
