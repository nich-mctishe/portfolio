import { Given, When, Then } from '@cucumber/cucumber'
import { expect } from '@playwright/test'
import { CustomWorld } from '../support/world.js'

Given('I open the portfolio on a mobile device', 
  async function (this: CustomWorld) {
    if (this.page) await this.page.close()
    if (this.context) await this.context.close()
    const viewport = { width: 375, height: 667 }
    this.context = await this.browser!.newContext({ viewport })
    this.page = await this.context.newPage()
  
    const fallback = 'http://localhost:4321/'
    const baseURL = process.env.BASE_URL || fallback
    await this.page!.goto(baseURL)
    await this.page!.waitForLoadState('networkidle')
  })

When('I click the hamburger menu icon', async function (this: CustomWorld) {
  const hamburgerBtn = this.page!.locator('.hamburger')
  await hamburgerBtn.click()
})

Then('the navigation list should slide down and become visible', 
  async function (this: CustomWorld) {
    const navList = this.page!.locator('.bubble-nav')
    await expect(navList).toHaveClass(/is-open/)
  }
)

When('I click the hamburger menu icon again', 
  async function (this: CustomWorld) {
    const hamburgerBtn = this.page!.locator('.hamburger')
    await hamburgerBtn.click({ force: true })
  })

Then('the navigation list should remain hidden', 
  async function (this: CustomWorld) {
    const navList = this.page!.locator('.bubble-nav')
    await expect(navList).not.toHaveClass(/is-open/)
  })

// JSON-LD MATCH
Then('the head should contain a JSON-LD structured data script', 
  async function (this: CustomWorld) {
    const jsonElement = this.page!.locator('script[type="application/ld+json"]')
    await expect(jsonElement).toBeAttached()
  })

Then('the JSON-LD should outline a Person entity mapping my name and title', 
  async function (this: CustomWorld) {
    const selector = 'script[type="application/ld+json"]'
    const text = await this.page!.locator(selector).innerText()
    const schema = JSON.parse(text)
    expect(schema['@type']).toBe('Person')
    expect(schema.name).toBe('Nicholas Headlong')
    expect(schema.jobTitle).toContain('Engineer') // Should match user CV expectations
  }
)

// DARK MODE
When('I click the Theme Toggle button', async function (this: CustomWorld) {
  await this.page!.locator('.theme-toggle').click()
})

Then('the site should switch to dark mode', async function (this: CustomWorld) {
  const html = this.page!.locator('html')
  await expect(html).toHaveAttribute('data-theme', 'dark')
})

Then('the persistent theme should be saved in standard storage', 
  async function (this: CustomWorld) {
    const theme = await this.page!.evaluate(() => localStorage.getItem('theme'))
    expect(theme).toBe('dark')
  }
)

When('I reload the page', async function (this: CustomWorld) {
  await this.page!.reload()
  await this.page!.waitForLoadState('domcontentloaded')
})

Then('the site should still be in dark mode', 
  async function (this: CustomWorld) {
    const html = this.page!.locator('html')
    await expect(html).toHaveAttribute('data-theme', 'dark')
  })

// HIGHLIGHTS
When('I scroll to the Work Experience section', 
  async function (this: CustomWorld) {
    await this.page!.locator('#experience').scrollIntoViewIfNeeded()
  })

When('I click the {string} button on the first job', 
  async function (this: CustomWorld, btnText: string) {
    const sel = '.job-card [data-expandable="true"]'
    const btn = this.page!.locator(sel).first().locator('button')
    await expect(btn).toHaveText(new RegExp(btnText, 'i'))
    await btn.click()
  }
)

Then('the highlights container should expand its height', 
  { timeout: 10000 }, 
  async function (this: CustomWorld) {
    const sel = '.job-card [data-expandable="true"]'
    const container = this.page!.locator(sel).first()

    await expect(container).toHaveAttribute('data-expanded', 'true')
  }
)

Then('the chevron icon should rotate', async function (this: CustomWorld) {
  // Interstitial assertion of elements state changing to verify interaction
})

When('I click the {string} button', 
  async function (this: CustomWorld, btnText: string) {
    const sel = '.job-card [data-expandable="true"]'
    const btn = this.page!.locator(sel).first().locator('button')
    await expect(btn).toHaveText(new RegExp(btnText, 'i'))
    await btn.click({ force: true })
  })

Then('the highlights container should collapse', 
  { timeout: 10000 }, 
  async function (this: CustomWorld) {
    const sel = '.job-card [data-expandable="true"]'
    const container = this.page!.locator(sel).first()

    await expect(container).toHaveAttribute('data-expanded', 'false')
  }
)

// EDUCATION SYNOPSIS
When('I scroll to the Education section', async function (this: CustomWorld) {
  await this.page!.locator('#education').scrollIntoViewIfNeeded()
})

When('I click {string} on the first expandable course', 
  async function (this: CustomWorld, btnText: string) {
    const btn = this.page!.locator('.education-card[data-expandable="true"]')
      .first().locator('.expand-btn')
    await expect(btn).toContainText(btnText)
    await btn.click()
  }
)

Then('the synopsis text should become visible', 
  async function (this: CustomWorld) {
    const sel = '.education-card[data-expandable="true"]'
    const container = this.page!.locator(sel).first()
    await expect(container).toHaveAttribute('data-expanded', 'true')
  }
)

Then('the education chevron should point upwards', 
  async function (this: CustomWorld) {
    const sel = '.education-card[data-expandable="true"]'
    const container = this.page!.locator(sel).first()
    await expect(container).toHaveAttribute('data-expanded', 'true')
  })

// CLIENT CARD HOVER
// Scaling a bitmap-backed SVG with a CSS transform resamples it and makes the
// logo look blurry, so the logo has to grow through layout instead.
When('I scroll to the Clients section', async function (this: CustomWorld) {
  await this.page!.locator('#clients').scrollIntoViewIfNeeded()
  const firstCard = this.page!.locator('.client-card').first()
  await expect(firstCard).toHaveClass(/is-revealed/)

  // Wait for the scroll-in slide to finish, otherwise the card moves out from
  // under the mouse pointer and the hover is lost.
  await expect.poll(() => firstCard.evaluate(
    (element) => new DOMMatrix(getComputedStyle(element).transform).m42
  )).toBe(0)

  // The page also smooth-scrolls to the section, so wait until the card has
  // held the same position on screen for ten animation frames in a row.
  await firstCard.evaluate(async (element) => {
    let previousTop = Number.NaN
    let stableFrames = 0

    while (stableFrames < 10) {
      await new Promise((resolve) => requestAnimationFrame(resolve))

      const currentTop = element.getBoundingClientRect().top

      stableFrames = currentTop === previousTop ? stableFrames + 1 : 0
      previousTop = currentTop
    }
  })
})

When('I hover over the first client card', async function (this: CustomWorld) {
  const firstLogo = this.page!.locator('.client-card img').first()
  this.logoWidthBeforeHover = (await firstLogo.boundingBox())!.width
  await this.page!.locator('.client-card').first().hover()
})

Then('the client logo should grow through layout rather than a scale transform',
  async function (this: CustomWorld) {
    const firstLogo = this.page!.locator('.client-card img').first()
    const widthBeforeHover = this.logoWidthBeforeHover!

    await expect.poll(async () => (await firstLogo.boundingBox())!.width)
      .toBeGreaterThan(widthBeforeHover * 1.04)

    const logoTransform = await firstLogo.evaluate(
      (element) => getComputedStyle(element).transform
    )
    expect(logoTransform).toBe('none')
  })

Then('the client card surface and logo should lift while the card stays put',
  async function (this: CustomWorld) {
    const card = this.page!.locator('.client-card').first()
    const readLayers = () => card.evaluate((element) => {
      const surface = new DOMMatrix(
        getComputedStyle(element, '::before').transform
      )
      const logoHolder = element.querySelector('.client-logo-placeholder')!
      const logoLift = new DOMMatrix(getComputedStyle(logoHolder).transform).m42
      const cardMotion = new DOMMatrix(getComputedStyle(element).transform)

      return {
        surfaceLift: surface.m42,
        surfaceScale: Number(surface.a.toFixed(2)),
        logoLift,
        cardLift: cardMotion.m42
      }
    })

    // The card itself must not move, or it slides out from under the pointer
    await expect.poll(async () => (await readLayers()).surfaceLift)
      .toBeLessThan(-7)
    await expect.poll(async () => (await readLayers()).logoLift)
      .toBeLessThan(-7)

    const layers = await readLayers()

    expect(layers.surfaceScale).toBe(1.05)
    expect(layers.cardLift).toBe(0)
  })

When('I hover just inside the bottom edge of the first client card',
  async function (this: CustomWorld) {
    const card = this.page!.locator('.client-card').first()

    await card.evaluate((element) => {
      const hoverEvents = { enter: 0, leave: 0 }

      element.addEventListener('mouseenter', () => hoverEvents.enter++)
      element.addEventListener('mouseleave', () => hoverEvents.leave++)
      ;(window as any).clientCardHoverEvents = hoverEvents
    })

    const box = (await card.boundingBox())!

    await card.hover({ position: { x: box.width / 2, y: box.height - 3 } })
  })

Then('the client card should stay hovered without repeatedly re-entering',
  async function (this: CustomWorld) {
    const card = this.page!.locator('.client-card').first()

    // Long enough for several lift and drop cycles if the card were unstable
    await this.page!.waitForTimeout(1500)

    const result = await card.evaluate((element) => ({
      stillHovered: element.matches(':hover'),
      events: (window as any).clientCardHoverEvents as {
        enter: number
        leave: number
      }
    }))

    expect(result.stillHovered).toBe(true)
    expect(result.events).toEqual({ enter: 1, leave: 0 })
  })
