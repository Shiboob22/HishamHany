import { test, expect, type Page } from '@playwright/test'

// The lens stage. Test browsers render WebGL in software, which the scene
// declines, so these runs cover the CSS iris every visitor can fall back to.
const scrollStage = (page: Page, p: number) =>
  page.evaluate((at) => {
    const wrap = document.querySelector<HTMLElement>('.lens')!
    const travel = wrap.offsetHeight - wrap.querySelector<HTMLElement>('.lens-stage')!.offsetHeight
    window.scrollTo(0, window.scrollY + wrap.getBoundingClientRect().top + travel * at)
  }, p)
const aboutClip = (page: Page) => page.locator('#about').evaluate((el) => getComputedStyle(el).clipPath)

async function openHome(page: Page) {
  await page.addInitScript(() => sessionStorage.setItem('hh-intro', '1'))
  await page.goto('/')
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.intro ?? 'done'), { timeout: 20_000 }).toBe('done')
}

test.describe('Lens stage', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } })

  test('stays shut, then opens fully onto About, and closes again on the way up', async ({ page }) => {
    await openHome(page)
    await scrollStage(page, 0.3)
    await expect(page.locator('.lens-still')).not.toHaveCSS('opacity', '0')
    await expect(page.locator('canvas.lens-canvas')).toHaveCount(0)
    expect(await aboutClip(page)).not.toBe('none')

    await scrollStage(page, 0.98)
    await expect.poll(() => aboutClip(page)).toBe('none')
    await expect(page.locator('.lens-optics')).toBeHidden()
    await expect(page.locator('#about').getByRole('link')).toBeInViewport({ ratio: 1 })
    await expect(page.locator('.site-header')).not.toHaveClass(/stage-vars/)

    await scrollStage(page, 0)
    await expect.poll(() => aboutClip(page)).not.toBe('none')
    await expect(page.locator('.lens-quote')).toHaveCSS('opacity', '1')
  })

  test('opens when the keyboard reaches the link inside it', async ({ page }) => {
    await openHome(page)
    await page.locator('#about a').focus()
    await expect.poll(() => aboutClip(page)).toBe('none')
    await expect(page.locator('#about a')).toBeInViewport({ ratio: 1 })
  })

  test('gives short screens the plain section', async ({ page }) => {
    await page.setViewportSize({ width: 844, height: 390 })
    await openHome(page)
    expect(await aboutClip(page)).toBe('none')
    await expect(page.locator('.lens-stage')).toHaveCSS('display', 'contents')
  })
})

test('Lens stage with reduced motion is a still and a plain section', async ({ page }) => {
  await page.goto('/')
  expect(await aboutClip(page)).toBe('none')
  await expect(page.locator('.lens-stage')).toHaveCSS('display', 'contents')
  await expect(page.locator('canvas.lens-canvas')).toHaveCount(0)
})
