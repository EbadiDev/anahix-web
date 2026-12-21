import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ javaScriptEnabled: false })
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url())
    if (url.origin !== 'https://example.invalid') return route.abort()
    if (!route.request().isNavigationRequest()) return route.abort()
    return route.fulfill({
      path: `node_modules/.cache/public-preview${url.pathname === '/' ? '' : url.pathname}/index.html`,
    })
  })
  await page.goto('https://example.invalid/')
  await page
    .getByRole('link', { name: 'اشتراک آزمایشی' })
    .click({ timeout: 4000 })
  assert.equal(await page.locator('h1').innerText(), 'اشتراک آزمایشی')
  assert.equal(await page.locator('img').count(), 0)
  assert.equal(
    await page.locator('meta[property="og:image"]').getAttribute('content'),
    'https://example.invalid/sample.webp',
  )
  assert.equal(
    await page.locator('link[rel=canonical]').getAttribute('href'),
    page.url(),
  )
  assert.equal(await page.locator('meta[name=description]').count(), 1)
  console.log(
    'Verified static product content and head in Chrome with JavaScript disabled',
  )
} finally {
  await browser.close()
}
