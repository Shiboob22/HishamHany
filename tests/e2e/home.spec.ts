import { test, expect } from '@playwright/test'
import { projects } from '../../lib/projects'

test.describe('Home page (Plate)', () => {
  test('loads and shows every act, with one h1 and no runtime errors', async ({ page }) => {
    const pageErrors: string[] = []
    page.on('pageerror', (e) => pageErrors.push(e.message))

    await page.goto('/')
    await expect(page.locator('#contact')).toBeVisible({ timeout: 30_000 })

    for (const id of ['#plate-01', '#plate-detail', '#photographer', '#index']) {
      await expect(page.locator(id)).toBeAttached()
    }
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(/Hisham\s*Hany\s*,\s*photographer in Cairo/)
    expect(pageErrors, pageErrors.join('\n')).toEqual([])
  })

  test('hangs the curated plates, each linking to its series', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('#contact')).toBeVisible({ timeout: 30_000 })
    // Hero + Mercedes detail study + three automotive + two people plates.
    const series = await page.locator('main [data-plate] a[href^="/work/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')))
    expect(new Set(series).size).toBe(7)
    await expect(page.locator('#plate-detail .plate-stack__frame')).toHaveCount(3)
  })

  test('the index links every project', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('#contact')).toBeVisible({ timeout: 30_000 })
    const hrefs = await page.locator('#index a[href^="/work/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')))
    expect(new Set(hrefs).size).toBe(projects.length)
  })

  test('favicon is served (no 404)', async ({ page }) => {
    const res = await page.request.get('/favicon.ico')
    expect(res.status()).toBeLessThan(400)
  })
})
