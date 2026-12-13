import { test, expect } from '@playwright/test'

test.describe('Visual Regression', () => {
  test.beforeEach(async ({ page }) => {
    // Set VRT mode for deterministic components
    await page.addInitScript(() => {
      (window as any).__VRT__ = true
    })
  })

  test('Homepage maintains layout integrity', async ({ page }) => {
    await page.goto('')
    
    // Ensure all critical animations and elements are loaded
    await page.waitForLoadState('networkidle')

    // Wait for Astro scroll animations to settle or reveal classes to trigger
    await page.waitForTimeout(1000) 

    await expect(page).toHaveScreenshot('homepage-layout.png', {
      fullPage: true,
      maxDiffPixels: 500,
      mask: [
        page.locator('.bubbles-bg'), 
        page.locator('.bubble-large')
      ],
      animations: 'disabled',
    })
  })

  test('Dark mode maintains layout integrity', async ({ page }) => {
    await page.goto('')
    await page.waitForLoadState('networkidle')

    // Toggle dark mode
    const themeBtn = page.locator('button[aria-label="Toggle dark mode"]')
    if (await themeBtn.isVisible()) {
      await themeBtn.click()
      await page.waitForTimeout(500) // Wait for transition
    }

    await expect(page).toHaveScreenshot('homepage-darkmode.png', {
      fullPage: true,
      maxDiffPixels: 500,
      mask: [
        page.locator('.bubbles-bg'), 
        page.locator('.bubble-large')
      ],
      animations: 'disabled',
    })
  })

  test('Skills section maintains design', async ({ page }) => {
    await page.goto('')
    await page.waitForLoadState('networkidle')
    const section = page.locator('#skills')
    await section.scrollIntoViewIfNeeded()
    await page.waitForTimeout(2000)
    await expect(section).toHaveScreenshot('section-skills.png', {
      maxDiffPixels: 500,
      animations: 'disabled',
    })
  })

  test('Experience section maintains design', async ({ page }) => {
    await page.goto('')
    await page.waitForLoadState('networkidle')
    const section = page.locator('#experience')

    // The section is taller than the viewport, so the screenshot used to
    // depend on scroll timing in three ways:
    //  1. The sticky header was captured at whatever height the page had
    //     scrolled to, overlapping the middle of the section.
    //  2. Elements with the reveal class only fade in once the intersection
    //     observer sees them, so lower timeline items were captured half
    //     faded or not at all. The section also sits inside its own reveal
    //     wrapper in index.astro, which slides up 2rem while fading in, so
    //     Playwright could not see the section as stable under load.
    //  3. The page scrolls smoothly, so the section kept moving after the
    //     scroll was requested.
    // Hide the header, scroll instantly and reveal everything up front so
    // the capture is the same wherever the page happens to be scrolled.
    await page.addStyleTag({
      content: `
        .site-header { visibility: hidden !important; }
        html { scroll-behavior: auto !important; }
      `,
    })
    await page.evaluate(() => {
      document
        .querySelectorAll('.reveal')
        .forEach((item) => item.classList.add('is-revealed'))
    })
    await section.evaluate((element) => {
      window.scrollTo(0, window.scrollY + element.getBoundingClientRect().top)
    })

    // Wait for the longest reveal transition (0.8s plus the stagger delay of
    // up to 1s) to finish instead of guessing with a fixed timeout. Opacity
    // is not checked because client cards rest at a deliberate 0.8, and the
    // opacity and transform transitions share the same duration.
    await page.waitForFunction(() =>
      Array.from(document.querySelectorAll('.reveal')).every((item) => {
        const { transform } = getComputedStyle(item)

        return transform === 'none' || transform === 'matrix(1, 0, 0, 1, 0, 0)'
      }),
    )
    await page.evaluate(() => document.fonts.ready)

    // Capture a clip of the full page instead of the element. An element
    // screenshot makes Playwright scroll a section taller than the viewport
    // into view and wait for it to be stable, and it can time out waiting
    // for that under load even though the page is perfectly still.
    const box = await section.evaluate((element) => {
      const rect = element.getBoundingClientRect()

      return {
        x: rect.left + window.scrollX,
        y: rect.top + window.scrollY,
        width: rect.width,
        height: rect.height,
      }
    })
    await expect(page).toHaveScreenshot('section-experience.png', {
      fullPage: true,
      clip: box,
      maxDiffPixels: 500,
      animations: 'disabled',
    })
  })

  test('Education section maintains design', async ({ page }) => {
    await page.goto('')
    await page.waitForLoadState('networkidle')
    const section = page.locator('#education')
    await section.scrollIntoViewIfNeeded()
    await page.waitForTimeout(2000)
    await expect(section).toHaveScreenshot('section-education.png', {
      maxDiffPixels: 500,
      animations: 'disabled',
    })
  })

  test('Clients section maintains design', async ({ page }) => {
    await page.goto('')
    await page.waitForLoadState('networkidle')
    const section = page.locator('#clients')
    await section.scrollIntoViewIfNeeded()
    await page.waitForTimeout(2000)
    await expect(section).toHaveScreenshot('section-clients.png', {
      maxDiffPixels: 700,
      animations: 'disabled',
    })
  })

  test('Footer maintains design', async ({ page }) => {
    await page.goto('')
    await page.waitForLoadState('networkidle')
    const footer = page.locator('.site-footer')
    await footer.scrollIntoViewIfNeeded()
    await expect(footer).toHaveScreenshot('footer.png', {
      maxDiffPixels: 100
    })
  })
})
