import { test, expect } from '@playwright/test'

// Slug of the first project (see lib/projects.ts: "Glitch Club — Outdoor").
const SLUG = 'glitch-goods-street-edition'

test.describe('Case-study page (magazine template)', () => {
  test('renders cover, fact sheet, spread, and the next-project invitation', async ({ page }) => {
    const pageErrors: string[] = []
    page.on('pageerror', (e) => pageErrors.push(e.message))

    await page.goto(`/work/${SLUG}`)

    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('h1')).toContainText(/glitch goods/i)

    // Fact sheet exposes the core production facts.
    await expect(page.getByText('Client', { exact: true })).toBeVisible()
    await expect(page.getByText('Year', { exact: true })).toBeVisible()

    // The sequenced spread carries at least one image.
    const imgs = page.locator('main img')
    expect(await imgs.count()).toBeGreaterThan(0)

    // Closer: next-project invitation.
    await expect(page.getByText('Next Project')).toBeVisible()

    expect(pageErrors, pageErrors.join('\n')).toEqual([])
  })

  test('contact sheet: numbered frames, opens the viewer, flips back', async ({ page }) => {
    await page.goto(`/work/${SLUG}`)
    const pill = page.getByRole('button', { name: 'Contact sheet' })
    await pill.scrollIntoViewIfNeeded()
    await pill.click()
    await expect(pill).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByText(/: \d+ frames$/)).toBeVisible()
    const cells = page.getByRole('button', { name: /^Open frame \d+ of \d+/ })
    expect(await cells.count()).toBeGreaterThan(1)
    await cells.nth(1).click()
    await expect(page.getByRole('dialog', { name: /gallery viewer/ })).toContainText(/^.*2 \/ \d+/)
    await page.keyboard.press('Escape')
    await pill.click()
    await expect(pill).toHaveAttribute('aria-pressed', 'false')
    await expect(cells).toHaveCount(0)
  })

  test.describe('with smooth scroll', () => {
    test.use({ contextOptions: { reducedMotion: 'no-preference' } })
    test('closing the contact sheet returns to where the reader was', async ({ page }) => {
      await page.goto('/work/mercedes-benz-gle-450-detail-study')
      await expect(page.locator('html')).toHaveClass(/lenis/)
      const last = page.getByRole('button', { name: /^Open image \d+ of/ }).last()
      await last.scrollIntoViewIfNeeded()
      await page.waitForTimeout(500) // let the scroll settle
      const before = await page.evaluate(() => window.scrollY)
      expect(before).toBeGreaterThan(10_000)
      const pill = page.getByRole('button', { name: 'Contact sheet' })
      await pill.click()
      await expect(pill).toHaveAttribute('aria-pressed', 'true')
      await page.waitForTimeout(1500)
      await pill.click()
      await expect(pill).toHaveAttribute('aria-pressed', 'false')
      await expect.poll(async () => Math.abs((await page.evaluate(() => window.scrollY)) - before)).toBeLessThan(50)
    })
  })

  test('opens and closes the spread lightbox via keyboard', async ({ page }) => {
    await page.goto(`/work/${SLUG}`)
    await page.getByRole('button', { name: /open image \d+ of/i }).first().click()

    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })

  test('Back closes an open photo and stays on the page', async ({ page }) => {
    await page.goto('/portfolio')
    await page.goto(`/work/${SLUG}`)
    const frame = page.getByRole('button', { name: /open image 1 of/i })
    const dialog = page.getByRole('dialog', { name: /gallery viewer/ })
    await frame.click()
    await page.keyboard.press('ArrowRight')
    await page.goBack()
    await expect(dialog).toBeHidden()
    await expect(page).toHaveURL(new RegExp(`/work/${SLUG}$`))

    // Closing any other way must not leave a spare Back press behind.
    await frame.click()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect.poll(() => page.evaluate(() => window.history.state?.lightbox)).toBeFalsy()
    await page.goBack()
    await expect(page).toHaveURL(/\/portfolio$/)
  })

  test('shows related projects that link to other case studies', async ({ page }) => {
    await page.goto(`/work/${SLUG}`)
    await expect(page.getByText('Related Projects')).toBeVisible()
    const relatedLinks = page.locator('.related-card a[href^="/work/"]')
    expect(await relatedLinks.count()).toBeGreaterThan(0)
  })

  // The page clips sideways overflow, so a too-wide title loses letters silently.
  test('fits the longest next-project title on a small phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 })
    await page.goto('/work/seat-ibiza-dealer-campaign')
    const title = page.getByRole('link', { name: /^Next project/ }).getByText('New Administrative Capital')
    const right = await title.evaluate((el) => {
      const range = document.createRange()
      range.selectNodeContents(el)
      return range.getBoundingClientRect().right
    })
    expect(right).toBeLessThanOrEqual(320)
  })

  test('unknown slug returns 404', async ({ page }) => {
    const res = await page.goto('/work/not-a-real-project')
    expect(res?.status()).toBe(404)
  })
})
