import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

// The immersive home in full motion. The global config forces reduced motion
// through contextOptions, so opt back in at the same key — the top-level
// reducedMotion option does not win over it.
test.use({ contextOptions: { reducedMotion: 'no-preference' } })

const RULES = ['label', 'image-alt', 'document-title', 'html-has-lang', 'heading-order', 'link-name', 'button-name', 'aria-required-attr', 'duplicate-id']

const introState = (page: Page) => page.evaluate(() => document.documentElement.dataset.intro ?? null)

async function waitForIntroDone(page: Page) {
  await expect.poll(() => introState(page), { timeout: 20_000 }).toBe('done')
}

/** Immersive scenes run on every device with motion allowed, phones included. */
const immersive = (page: Page) =>
  page.evaluate(() => matchMedia('(prefers-reduced-motion: no-preference)').matches)

test.describe('Intro — the viewfinder', () => {
  test('opens onto the hero and frees the page within 800ms', async ({ page }) => {
    // Timestamp every state the inline bootstrap and the Loader set.
    await page.addInitScript(() => {
      const w = window as Window & { __states?: [string | null, number][] }
      w.__states = []
      new MutationObserver(() => w.__states!.push([document.documentElement.dataset.intro ?? null, performance.now()]))
        .observe(document, { attributes: true, subtree: true, attributeFilter: ['data-intro'] })
    })
    await page.goto('/')
    await waitForIntroDone(page)
    await expect(page.locator('.intro-overlay')).toBeHidden()
    await expect(page.getByRole('heading', { level: 1 })).toBeInViewport()
    await expect(page.locator('.site-header')).toHaveCSS('opacity', '1')
    const states = await page.evaluate(() => (window as Window & { __states?: [string | null, number][] }).__states!)
    const started = states.find(([s]) => s === 'full')![1]
    const done = states.find(([s]) => s === 'done')![1]
    // 800ms cap plus timer slack for a busy CI main thread.
    expect(done - started).toBeLessThan(1000)
  })

  test('largest contentful paint is hero content, early — the intro never delays it', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'LargestContentfulPaint is Chromium-only')
    await page.goto('/')
    await waitForIntroDone(page)
    // Chrome treats an image filling the whole viewport as a background and
    // skips it as a candidate, so the hero's LCP is its headline — painted in
    // the first HTML, under the intro (LCP ignores occlusion), not after it.
    const lcp = await page.evaluate(
      () =>
        new Promise<{ inHero: boolean; time: number }>((resolve) => {
          new PerformanceObserver((list) => {
            const last = list.getEntries().at(-1) as PerformanceEntry & { element?: Element; startTime: number }
            resolve({ inHero: !!last.element?.closest('#hero-section'), time: last.startTime })
          }).observe({ type: 'largest-contentful-paint', buffered: true })
        }),
    )
    expect(lcp.inHero).toBe(true)
    expect(lcp.time).toBeLessThan(2500)
  })

  test('any key fast-forwards it — nobody waits on a flourish', async ({ page }) => {
    await page.goto('/')
    await page.keyboard.press('Shift')
    await expect.poll(() => introState(page), { timeout: 800 }).toBe('done')
  })

  test('plays once per session, and never on reload or a deep link', async ({ page }) => {
    await page.goto('/')
    await waitForIntroDone(page)

    // Same tab, fresh navigation: already seen.
    await page.goto('/about')
    await page.goto('/')
    expect(await introState(page)).toBeNull()

    // A reload restores the reader's place — no intro over it.
    await page.reload()
    expect(await introState(page)).toBeNull()

    // A deep link lands on its target.
    await page.goto('/#portfolio')
    expect(await introState(page)).toBeNull()
    await expect(page.locator('#portfolio')).toBeInViewport()
  })
})

test.describe('Chapter journey', () => {
  test('uses no GSAP pins — every scene is CSS sticky', async ({ page }) => {
    await page.goto('/')
    await waitForIntroDone(page)
    expect(await page.locator('.pin-spacer').count()).toBe(0)
  })

  test('a scene holds still, then recedes once the next one covers it', async ({ page }) => {
    await page.goto('/')
    await waitForIntroDone(page)
    test.skip(!(await immersive(page)), 'scroll-driven scenes need motion allowed')

    const first = page.locator('#work .chapter').first()
    const geometry = () =>
      first.evaluate((li) => {
        const stage = li.querySelector('.chapter-stage')!.getBoundingClientRect()
        const t = getComputedStyle(li.querySelector('.scene-recede')!).transform
        const scale = t === 'none' ? 1 : parseFloat(t.replace('matrix(', '').split(',')[0])
        return { stageTop: stage.top, scale, liTop: li.getBoundingClientRect().top, vh: innerHeight }
      })

    // Arrived: the li's top meets the viewport's top — scroll there.
    const arrive = await first.evaluate((li) => scrollY + li.getBoundingClientRect().top)
    await page.evaluate((y) => window.scrollTo(0, y + 40), arrive)
    await page.waitForTimeout(1500)
    const held = await geometry()
    expect(Math.abs(held.stageTop)).toBeLessThan(1) // sticky: pinned at top 0
    expect(held.scale).toBeGreaterThan(0.995)

    // Covered: scroll most of a viewport past the hold.
    const hold = await first.evaluate((li) => (parseFloat(getComputedStyle(li).getPropertyValue('--hold')) / 100) * innerHeight)
    await page.evaluate((y) => window.scrollTo(0, y), arrive + hold + (await page.evaluate(() => innerHeight)) * 0.9)
    await page.waitForTimeout(1800)
    const covered = await geometry()
    expect(covered.scale).toBeLessThan(0.97)
  })

  test('opening the menu over a held scene leaves the scene where it is', async ({ page, isMobile }) => {
    if (!isMobile) await page.setViewportSize({ width: 900, height: 800 }) // the button's range
    await page.goto('/')
    await waitForIntroDone(page)
    test.skip(!(await immersive(page)), 'sticky scenes need motion allowed')
    const first = page.locator('#work .chapter').first()
    const arrive = await first.evaluate((li) => scrollY + li.getBoundingClientRect().top)
    await page.evaluate((y) => window.scrollTo(0, y + 40), arrive)
    await page.waitForTimeout(800)
    await page.getByRole('button', { name: /open menu/i }).click()
    const top = await first.evaluate((li) => li.querySelector('.chapter-stage')!.getBoundingClientRect().top)
    expect(Math.abs(top)).toBeLessThan(1)
  })

  test('keeps layout steady — CLS stays under 0.1 through the intro and the first scenes', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'layout-shift entries are Chromium-only')
    await page.addInitScript(() => {
      ;(window as Window & { __cls?: number }).__cls = 0
      new PerformanceObserver((list) => {
        for (const e of list.getEntries() as Array<PerformanceEntry & { value: number; hadRecentInput: boolean }>) {
          if (!e.hadRecentInput) (window as Window & { __cls?: number }).__cls! += e.value
        }
      }).observe({ type: 'layout-shift', buffered: true })
    })
    await page.goto('/')
    await waitForIntroDone(page)
    for (let i = 1; i <= 4; i++) {
      await page.evaluate((k) => window.scrollTo(0, innerHeight * k), i)
      await page.waitForTimeout(400)
    }
    const cls = await page.evaluate(() => (window as Window & { __cls?: number }).__cls)
    expect(cls).toBeLessThan(0.1)
  })

  test('has no structural a11y violations in the motion DOM — after the intro and mid-journey', async ({ page }) => {
    await page.goto('/')
    await waitForIntroDone(page)
    const scan = async () => (await new AxeBuilder({ page }).withRules(RULES).analyze()).violations.map((v) => v.id)
    expect(await scan()).toEqual([])
    await page.evaluate(() => window.scrollTo(0, innerHeight * 3))
    await page.waitForTimeout(1200)
    expect(await scan()).toEqual([])
  })

  test('keyboard focus brings a scene fully on stage', async ({ page }) => {
    await page.goto('/')
    await waitForIntroDone(page)
    test.skip(!(await immersive(page)), 'sticky scenes need motion allowed')
    const scene = page.locator('#work .chapter').nth(2)
    await scene.locator('a.stretched-link').focus()
    await page.waitForTimeout(300)
    // Inside its hold window: arrived (top ≤ 0) and not yet covered.
    const { top, hold } = await scene.evaluate((li) => ({
      top: li.getBoundingClientRect().top,
      hold: (parseFloat(getComputedStyle(li).getPropertyValue('--hold')) / 100) * innerHeight,
    }))
    expect(top).toBeLessThanOrEqual(1)
    expect(top).toBeGreaterThanOrEqual(-hold - 1)
  })
})
