import { BeforeAll, AfterAll, Before, After } from '@cucumber/cucumber'
import { chromium } from '@playwright/test'
import type { Browser } from '@playwright/test'
import { CustomWorld } from './world.js'

let browser: Browser

BeforeAll(async function () {
  // Headless by default so a local run never steals window focus.
  // Set HEADED=true to watch the browser while debugging.
  const isHeaded = process.env.HEADED === 'true'
  browser = await chromium.launch({ headless: !isHeaded })
})

AfterAll(async function () {
  await browser.close()
})

Before(async function (this: CustomWorld) {
  this.browser = browser
  this.context = await browser.newContext()
  this.page = await this.context.newPage()
})

After(async function (this: CustomWorld) {
  if (this.page) await this.page.close()
  if (this.context) await this.context.close()
})

// Case study scenarios need real content. Skip them (rather than fail) while
// the content file has no active featured study, so the section is not
// rendered and there is nothing to test. Checked through the browser because
// it resolves `localhost` the same way the scenarios themselves do.
Before({ tags: '@requires-case-studies' }, async function (this: CustomWorld) {
  const baseURL = (process.env.BASE_URL || 'http://localhost:4321/')
    .replace(/\/?$/, '/')

  await this.page!.goto(baseURL)

  if ((await this.page!.locator('#case-studies').count()) === 0) {
    return 'skipped'
  }
})
