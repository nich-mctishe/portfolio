import { Given, When, Then } from '@cucumber/cucumber'
import { expect } from '@playwright/test'
import { CustomWorld } from '../support/world.js'

// Always ends in a single slash so that 'case-studies/' can be appended.
const getBaseURL = () => {
  const fallback = 'http://localhost:4321/'
  const baseURL = process.env.BASE_URL || fallback

  return baseURL.replace(/\/?$/, '/')
}

const getSlugFromHref = (href: string, pageURL: string) => {
  return decodeURIComponent(new URL(href, pageURL).hash.slice(1))
}

Given('I open the case studies page', async function (this: CustomWorld) {
  await this.page!.goto(`${getBaseURL()}case-studies/`)
  await this.page!.waitForLoadState('networkidle')
})

When('I scroll to the Case Studies section',
  async function (this: CustomWorld) {
    await this.page!.locator('#case-studies').scrollIntoViewIfNeeded()
  }
)

Then('I should see at least one case study card',
  async function (this: CustomWorld) {
    const cards = this.page!.locator('a.case-study-card')

    await expect(cards.first()).toBeVisible()
    expect(await cards.count()).toBeGreaterThanOrEqual(1)
  }
)

When('I click the first case study card', async function (this: CustomWorld) {
  await this.page!.locator('a.case-study-card').first().click()
  await this.page!.waitForURL(/\/case-studies\/?#.+/)
  await this.page!.waitForLoadState('networkidle')
})

Then('the URL should point to a case study on the case studies page',
  async function (this: CustomWorld) {
    const url = new URL(this.page!.url())

    expect(url.pathname).toContain('/case-studies')
    expect(url.hash.length).toBeGreaterThan(1)
  }
)

Then('the matching case study should be visible and targeted',
  async function (this: CustomWorld) {
    const slug = decodeURIComponent(new URL(this.page!.url()).hash.slice(1))
    const article = this.page!.locator(`article.case-study[id="${slug}"]`)

    await expect(article).toBeVisible()
    await expect.poll(() => this.page!.evaluate((id) => {
      const target = document.getElementById(id)

      return target !== null && target.matches(':target')
    }, slug)).toBe(true)
  }
)

When('I follow the View all case studies link if it is shown',
  async function (this: CustomWorld) {
    const cards = this.page!.locator('a.case-study-card')
    const hrefs = await cards.evaluateAll((elements) => elements.map(
      (element) => element.getAttribute('href') ?? ''
    ))

    this.caseStudyCardSlugs = hrefs.map(
      (href) => getSlugFromHref(href, this.page!.url())
    )

    const viewAllLink = this.page!.locator('a.case-studies-view-all')

    this.viewAllLinkFound = (await viewAllLink.count()) > 0
    if (!this.viewAllLinkFound) return

    await Promise.all([
      this.page!.waitForURL(/\/case-studies\/?$/),
      viewAllLink.click(),
    ])
    await this.page!.waitForLoadState('networkidle')
  }
)

Then('the case studies page should list an article for every card',
  async function (this: CustomWorld) {
    // The view all link is optional, so there is nothing to check without it
    if (!this.viewAllLinkFound) return 'skipped'

    for (const slug of this.caseStudyCardSlugs) {
      const article = this.page!.locator(`article.case-study[id="${slug}"]`)

      await expect(article).toHaveCount(1)
    }

    const articleCount = await this.page!.locator('article.case-study').count()

    expect(articleCount).toBeGreaterThanOrEqual(this.caseStudyCardSlugs.length)
  }
)

When('I click the Cases navigation bubble', async function (this: CustomWorld) {
  const bubble = this.page!.locator('.bubble-nav a.nav-bubble', {
    hasText: 'Cases',
  })

  // The bubbles float in an endless animation, so Playwright never sees
  // them as stable; force the click past that actionability check.
  await bubble.click({ force: true })
  await this.page!.waitForURL(/#case-studies$/)
})

Then('the Case Studies section should be in view',
  async function (this: CustomWorld) {
    await expect(this.page!.locator('#case-studies')).toBeInViewport()
  }
)

When('I click the Back to home link', async function (this: CustomWorld) {
  await this.page!.locator('a.case-studies-back').click()
  await this.page!.waitForURL((url) => !url.pathname.includes('case-studies'))
  await this.page!.waitForLoadState('networkidle')
})

Then('I should be on the portfolio homepage',
  async function (this: CustomWorld) {
    const { pathname } = new URL(this.page!.url())

    expect(pathname).toBe(new URL(getBaseURL()).pathname)
  })
