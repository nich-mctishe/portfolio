import { chromium, type Page } from '@playwright/test'
import { injectAxe, getViolations } from 'axe-playwright'

const BASE_URL = 'http://localhost:4321/'

const AUDITED_PAGES = [
  { name: 'homepage', path: '' },
  { name: 'case studies page', path: 'case-studies/' },
]

const auditPage = async (
  page: Page,
  path: string,
  theme: 'light' | 'dark',
) => {
  await page.goto(`${BASE_URL}${path}`)
  await page.waitForLoadState('networkidle')

  if (theme === 'dark') {
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-theme', 'dark')
    })
  }

  // Scroll-reveal fades run for 0.8s; auditing mid-fade measures a blended
  // colour and reports false contrast failures, so wait for every CSS
  // transition (theme change included) to finish first.
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every(animation => !(animation instanceof CSSTransition)
        || animation.playState !== 'running'),
  )

  await injectAxe(page)
  const violations = await getViolations(page)

  return violations
}

const run = async () => {
  const browser = await chromium.launch()
  const themes: Array<'light' | 'dark'> = ['light', 'dark']
  let totalViolations = 0

  for (const auditedPage of AUDITED_PAGES) {
    for (const theme of themes) {
      const label = `${auditedPage.name}, ${theme} mode`
      const page = await browser.newPage()
      const violations = await auditPage(page, auditedPage.path, theme)
      await page.close()

      if (violations.length === 0) {
        console.log(`✅ [${label}] No accessibility violations found!`)
        continue
      }

      console.log(
        `❌ [${label}] Found ${violations.length} violation(s):\n`
      )
      violations.forEach((violation, index) => {
        console.log(
          `${index + 1}. [${violation.impact?.toUpperCase()}] ${violation.id}`
        )
        console.log(`   Description: ${violation.description}`)
        console.log(`   Help: ${violation.helpUrl}`)
        console.log(`   Nodes affected: ${violation.nodes.length}`)
        violation.nodes.forEach((node) => {
          console.log(`     - ${node.html.slice(0, 120)}`)
          if (node.failureSummary) {
            const fix = node.failureSummary.split('\n')[1]?.trim()
            console.log(`       Fix: ${fix}`)
          }
        })
        console.log()
      })
      totalViolations += violations.length
    }
  }

  await browser.close()
  process.exit(totalViolations > 0 ? 1 : 0)
}

run().catch((error) => {
  console.error('Audit failed:', error)
  process.exit(1)
})
