import { test, expect } from '@playwright/test'
import { projects } from '../../lib/projects'

// Without JavaScript the home page is the finished composition: hero, every
// plate, the index and the commission, nothing pre-hidden.
test.use({ javaScriptEnabled: false })

test.describe('Home without JavaScript', () => {
  test('is fully legible and navigable', async ({ page }) => {
    await page.goto('/')

    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    const hero = page.locator('#plate-01 img').first()
    await expect(hero).toBeVisible()
    await expect.poll(() => hero.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0), { timeout: 15_000 }).toBe(true)

    // Reveal-gated plates are only hidden when JS marks the document; here they are open.
    for (const o of await page.locator('[data-plate-reveal]').evaluateAll((els) => els.map((el) => getComputedStyle(el).opacity))) {
      expect(o).toBe('1')
    }

    const hrefs = await page.locator('a[href^="/work/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')))
    expect(new Set(hrefs).size).toBe(projects.length)

    await expect(page.locator('#contact')).toBeVisible()
    await expect(page.locator('.site-header')).toHaveCSS('opacity', '1')
  })
})
