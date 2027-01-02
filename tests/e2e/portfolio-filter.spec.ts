import { test, expect, type Page } from '@playwright/test'

const rail = (page: Page, name: string) =>
  page.getByRole('navigation', { name: 'Filter by category' }).getByRole('button', { name })

/** Photos of the current grid that are clipped shut or faded out. */
const hidden = (page: Page) =>
  page.locator('[data-photo]').evaluateAll(
    (frames) =>
      frames.filter((f) => !f.closest('.featured-strip') && getComputedStyle(f).clipPath.includes('100%')).length
  )

test.describe('Portfolio filter', () => {
  // The featured strip is pinned on desktop; removing it used to throw
  // (removeChild) and take the whole page down.
  test('switches category and back without breaking the page', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto('/portfolio')
    await rail(page, 'Automotive').click()
    await expect(page.getByRole('region', { name: 'Automotive projects' })).toBeVisible()
    await expect(page).toHaveURL(/category=Automotive/)
    await expect(rail(page, 'Automotive')).toHaveAttribute('aria-pressed', 'true')
    await expect.poll(() => hidden(page)).toBe(0)

    await rail(page, 'All').click()
    await expect(page.getByRole('region', { name: 'Featured projects' })).toBeVisible()
    await expect(page).toHaveURL(/\/portfolio$/)
    expect(errors).toEqual([])
  })

  test('the last of several quick choices wins', async ({ page }) => {
    await page.goto('/portfolio')
    await rail(page, 'Fashion').click()
    await rail(page, 'Editorial').click()
    await rail(page, 'Automotive').click()
    await expect(page.getByRole('region', { name: 'Automotive projects' })).toBeVisible()
    await expect.poll(() => hidden(page)).toBe(0)
    // Every grid frame gets its case-study morph name back.
    await expect
      .poll(() => page.locator('[data-photo]').evaluateAll((f) => f.every((e) => (e as HTMLElement).style.getPropertyValue('view-transition-name').startsWith('case-cover-'))))
      .toBe(true)
  })

  // The page clips sideways overflow, so a too-wide row loses its text silently.
  test('keeps every index row inside a small phone screen', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 })
    await page.goto('/portfolio')
    const rows = page.locator('section', { has: page.getByRole('heading', { name: 'Index' }) }).locator('a')
    await expect(rows).not.toHaveCount(0)
    const cut = await rows.locator('span').evaluateAll(
      (spans) => spans.filter((s) => s.getBoundingClientRect().right > document.documentElement.clientWidth).length
    )
    expect(cut).toBe(0)
  })
})
