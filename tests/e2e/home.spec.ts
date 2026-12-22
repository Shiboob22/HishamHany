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
    // Hero + Mercedes, SEAT and Volkswagen layered scenes + Glide + two people plates.
    const series = await page.locator('main [data-plate] a[href^="/work/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')))
    expect(new Set(series).size).toBe(7)
    await expect(page.locator('#plate-detail [data-layer]')).toHaveCount(3)
  })

  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    test(`hero planes stay registered and never show an edge (${reducedMotion})`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion })
      await page.goto('/')
      const read = () =>
        page.locator('.dome-hero').evaluate((hero) => {
          const imgs = [...hero.querySelectorAll('img')]
          const frame = hero.getBoundingClientRect()
          return {
            y: imgs.map((i) => new DOMMatrix(getComputedStyle(i).transform).f),
            boxes: new Set(imgs.map((i) => [i.offsetLeft, i.offsetTop, i.offsetWidth, i.offsetHeight].join())).size,
            feather: Number(getComputedStyle(hero, '::after').opacity),
            covered: imgs.every((i) => i.getBoundingClientRect().bottom >= frame.bottom),
          }
        })
      expect(await read()).toEqual({ y: [0, 0, 0, 0], boxes: 1, feather: 0, covered: true })
      await page.evaluate(() => window.scrollTo({ top: innerHeight * 0.9, behavior: 'instant' }))
      if (reducedMotion === 'no-preference') await expect.poll(async () => (await read()).y[3]).toBeLessThan(-30)
      const end = await read()
      expect([end.boxes, end.covered, end.feather]).toEqual([1, true, reducedMotion === 'reduce' ? 0 : 1])
      if (reducedMotion === 'reduce') expect(end.y).toEqual([0, 0, 0, 0])
    })
  }

  test('the index links every project', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('#contact')).toBeVisible({ timeout: 30_000 })
    const hrefs = await page.locator('#index a[href^="/work/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')))
    expect(new Set(hrefs).size).toBe(projects.length)
  })

  test('brief builds as you browse and goes out with the inquiry', async ({ page }) => {
    let sent: { references?: string[]; message?: string } = {}
    await page.route('**/api/contact', (route) => {
      sent = route.request().postDataJSON()
      return route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' })
    })
    await page.goto('/')
    await expect(page.locator('#contact')).toBeAttached({ timeout: 30_000 })
    await page.getByRole('button', { name: /Add to my brief/ }).first().click()
    await page.reload()
    // The New Capital series hangs twice (hero and layered scene): both buttons answer.
    await expect(page.locator('button[aria-pressed="true"]')).toHaveCount(2)
    await expect(page.locator('#contact').getByRole('list', { name: 'Series in my brief' }).or(page.locator('#contact section[aria-label="Series in my brief"] li'))).toHaveCount(1)

    await page.fill('#contact-your-name', 'Test')
    await page.fill('#contact-email-address', 'test@example.com')
    await page.getByRole('button', { name: /Send Inquiry/ }).click()
    await expect(page.getByText('Message received.')).toBeVisible()
    expect(sent.references).toHaveLength(1)
    expect(sent.message).toContain("I'm looking at:")
    expect(await page.evaluate(() => localStorage.getItem('hh-brief'))).toBeNull()
  })

  test('favicon is served (no 404)', async ({ page }) => {
    const res = await page.request.get('/favicon.ico')
    expect(res.status()).toBeLessThan(400)
  })
})
