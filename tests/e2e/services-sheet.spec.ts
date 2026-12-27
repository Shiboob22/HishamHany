import { test, expect, type Page } from '@playwright/test'

test.use({ contextOptions: { reducedMotion: 'no-preference' } })

const isSheet = (page: Page) => page.evaluate(() => innerWidth >= 1024)
/** Visible width of a photo's window over the photo's own width. */
const openness = (page: Page, i: number) =>
  page.locator('.productions-item').nth(i).evaluate((el) => parseFloat(el.style.getPropertyValue('--v')) / (el as HTMLElement).offsetWidth)

test('scrolling opens each production photo to its full width', async ({ page }) => {
  await page.goto('/services')
  test.skip(!(await isSheet(page)), 'the held row is wide screens only')
  for (let i = 0; i < 5; i++) {
    await page.evaluate((i) => {
      const s = document.querySelector<HTMLElement>('.productions')!
      window.scrollTo(0, s.offsetTop + ((i + 0.85) / 5) * (s.offsetHeight - innerHeight))
    }, i)
    await expect.poll(() => openness(page, i)).toBeCloseTo(1, 1)
    await expect(page.locator('.productions-link').nth(i)).toBeInViewport()
  }
})

test('a photo jumps to its production', async ({ page }) => {
  await page.goto('/services')
  await page.locator('.productions-link').nth(1).click()
  await expect(page).toHaveURL(/#automotive$/)
  await expect(page.locator('#automotive h2')).toBeInViewport()
})
