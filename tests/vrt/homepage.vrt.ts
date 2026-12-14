import { test, expect, type Page } from '@playwright/test'

const revealEverything = async (page: Page) => {
  await page.evaluate(() => {
    document
      .querySelectorAll('.reveal')
      .forEach((item) => item.classList.add('is-revealed'))
  })
}

const waitForRevealTransitionsAndFonts = async (page: Page) => {
  // Wait for the longest reveal transition (0.8s plus the stagger delay of up
  // to 1s) to finish instead of guessing with a fixed timeout. Opacity is not
  // checked because client cards rest at a deliberate 0.8, and the opacity
  // and transform transitions share the same duration.
  await page.waitForFunction(() =>
    Array.from(document.querySelectorAll('.reveal')).every((item) => {
      const { transform } = getComputedStyle(item)

      return transform === 'none' || transform === 'matrix(1, 0, 0, 1, 0, 0)'
    }),
  )
  // Components such as the case study cards add their own transitions on top
  // of the reveal one, so also wait until no CSS transition is still running.
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every(animation => !(animation instanceof CSSTransition)
        || animation.playState !== 'running'),
  )
  await page.evaluate(() => document.fonts.ready)
}

/**
 * Screenshots one section of the homepage in a state that does not depend on
 * scroll timing. Sections used to be captured after a fixed wait, which made
 * them flaky in three ways:
 *  1. The sticky header was captured at whatever height the page had scrolled
 *     to, overlapping the section.
 *  2. Elements with the reveal class only fade in once the intersection
 *     observer sees them, so lower items were captured half faded or not at
 *     all. Each section also sits inside its own reveal wrapper in
 *     index.astro, which slides up 2rem while fading in, so Playwright could
 *     not see the section as stable under load.
 *  3. The page scrolls smoothly, so the section kept moving after the scroll
 *     was requested.
 * Hide the header, scroll instantly and reveal everything up front so the
 * capture is the same wherever the page happens to be scrolled.
 */
const expectSectionScreenshot = async (
  page: Page,
  selector: string,
  snapshotName: string,
  maxDiffPixels: number,
  path = '',
  skipWhenMissing = false,
) => {
  await page.goto(path)
  await page.waitForLoadState('networkidle')
  const section = page.locator(selector)

  // Optional sections (case studies) only render once the content file has
  // an active study, so there is nothing to compare until then.
  test.skip(
    skipWhenMissing && (await section.count()) === 0,
    `${selector} is not rendered because no content is active yet`,
  )

  await page.addStyleTag({
    content: `
      .site-header { visibility: hidden !important; }
      html { scroll-behavior: auto !important; }
    `,
  })
  await revealEverything(page)
  await section.evaluate((element) => {
    window.scrollTo(0, window.scrollY + element.getBoundingClientRect().top)
  })

  await waitForRevealTransitionsAndFonts(page)

  // Capture a clip of the full page instead of the element. An element
  // screenshot makes Playwright scroll a section taller than the viewport
  // into view and wait for it to be stable, and it can time out waiting for
  // that under load even though the page is perfectly still.
  const box = await section.evaluate((element) => {
    const rect = element.getBoundingClientRect()

    return {
      x: rect.left + window.scrollX,
      y: rect.top + window.scrollY,
      width: rect.width,
      height: rect.height,
    }
  })

  await expect(page).toHaveScreenshot(snapshotName, {
    fullPage: true,
    clip: box,
    maxDiffPixels,
    animations: 'disabled',
  })
}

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
    await expectSectionScreenshot(page, '#skills', 'section-skills.png', 500)
  })

  test('Experience section maintains design', async ({ page }) => {
    await expectSectionScreenshot(
      page,
      '#experience',
      'section-experience.png',
      500,
    )
  })

  test('Education section maintains design', async ({ page }) => {
    await expectSectionScreenshot(
      page,
      '#education',
      'section-education.png',
      500,
    )
  })

  test('Clients section maintains design', async ({ page }) => {
    await expectSectionScreenshot(page, '#clients', 'section-clients.png', 700)
  })

  test('Case Studies section maintains design', async ({ page }) => {
    await expectSectionScreenshot(
      page,
      '#case-studies',
      'section-case-studies.png',
      500,
      '',
      true,
    )
  })

  test('Case Studies page maintains layout integrity', async ({ page }) => {
    await page.goto('case-studies/')
    await page.waitForLoadState('networkidle')
    test.skip(
      (await page.locator('article.case-study').count()) === 0,
      'The case studies page has no active studies yet',
    )
    await revealEverything(page)
    await waitForRevealTransitionsAndFonts(page)

    await expect(page).toHaveScreenshot('case-studies-page.png', {
      fullPage: true,
      maxDiffPixels: 500,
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
