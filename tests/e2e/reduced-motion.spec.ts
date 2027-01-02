import { test, expect } from '@playwright/test'

// The global config runs with reducedMotion: 'reduce'. Under that preference the
// native cursor must be restored and the custom cursor must stand down.
test.describe('Reduced motion', () => {
  test('restores the native cursor (does not hide it)', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('#contact')).toBeVisible({ timeout: 30_000 })

    const bodyCursor = await page.evaluate(() => getComputedStyle(document.body).cursor)
    expect(bodyCursor).not.toBe('none')
  })

  test('page is scrollable with native scrolling (Lenis disabled)', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('#contact')).toBeVisible({ timeout: 30_000 })

    await page.evaluate(() => window.scrollTo(0, 1500))
    await page.waitForTimeout(300)
    const y = await page.evaluate(() => window.scrollY)
    expect(y).toBeGreaterThan(0)
  })

  test('services contact sheet shows every photo whole, named and linked', async ({ page }) => {
    await page.goto('/services')
    const links = page.locator('.productions-link')
    await expect(links).toHaveCount(5)
    await expect(links.first()).toHaveAccessibleName('01 Fashion Campaigns')
    for (const item of await page.locator('.productions-item').all()) await expect(item).toHaveCSS('clip-path', 'none')
    expect(await page.locator('.productions').evaluate((el) => el.offsetHeight < innerHeight * 3)).toBe(true)
  })

  test('services workflow never pins — all seven steps readable in flow', async ({ page }) => {
    await page.goto('/services')
    const steps = page.locator('.workflow-step')
    await expect(steps).toHaveCount(7)
    // No ScrollTrigger pin spacer means the section flows with the document.
    expect(await page.locator('.pin-spacer').count()).toBe(0)
    // Step bodies are inline (the pinned side panel is absent).
    await expect(steps.first().locator('p')).toBeVisible()
  })

  test('case-study spread images are fully visible without scrubbing', async ({ page }) => {
    await page.goto('/work/mercedes-benz-gle-450-detail-study')
    const firstFrame = page.locator('.progressive-frame').first()
    await firstFrame.scrollIntoViewIfNeeded()
    const clip = await firstFrame.evaluate((el) => getComputedStyle(el).clipPath)
    expect(['none', 'inset(0% 0%)', 'inset(0px 0px)']).toContain(clip)
  })

  test('portfolio featured strip swipes natively (no pinning)', async ({ page }) => {
    await page.goto('/portfolio')
    await expect(page.getByText('Featured — scroll')).toBeVisible()
    expect(await page.locator('.pin-spacer').count()).toBe(0)
    // Every card can be reached: the row itself scrolls sideways.
    await page.locator('.featured-strip > div').last().evaluate((el) => { el.scrollLeft = el.scrollWidth })
    await expect(page.locator('.featured-strip a').last()).toBeInViewport({ ratio: 0.5 })
  })
})

test.describe('Full motion', () => {
  // Must override the same contextOptions key the global config sets — the
  // top-level reducedMotion option does not win over it.
  test.use({ contextOptions: { reducedMotion: 'no-preference' } })

  test('pinned featured strip clears the header and follows the keyboard', async ({ page }) => {
    await page.goto('/portfolio')
    test.skip(!(await page.evaluate(() => matchMedia('(min-width: 768px) and (pointer: fine)').matches)), 'pinned with a mouse only')
    await expect(page.locator('.pin-spacer')).toHaveCount(1)
    const links = page.locator('.featured-strip a')
    await page.getByRole('navigation', { name: 'Filter by category' }).getByRole('button').last().focus()
    for (let i = 0; i < 5; i++) await page.keyboard.press('Tab')
    await expect(links.nth(4)).toBeFocused()
    await expect(links.nth(4)).toBeInViewport({ ratio: 0.95 })
    const header = (await page.locator('.site-header').boundingBox())!
    expect((await page.getByText('Featured — scroll').boundingBox())!.y).toBeGreaterThan(header.y + header.height)
    // The page moved the row; the section itself never scrolls out of step.
    expect(await page.locator('.featured-strip').evaluate((el) => el.scrollLeft)).toBe(0)
  })

  // The follower ring is additive: the native pointer is never hidden, on any
  // device, with or without motion.
  test('never hides the native cursor', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('#contact')).toBeVisible({ timeout: 30_000 })
    const cursor = await page.evaluate(() => getComputedStyle(document.body).cursor)
    expect(cursor).not.toBe('none')
  })
})
