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
