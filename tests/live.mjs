import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { localOrigin } from './origin.mjs'

const base = localOrigin
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  const { data } = await (
    await page.request.get(`${base}/api/v1/products`)
  ).json()
  assert.ok(data.length)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/*', (route) => {
    const req = route.request()
    const url = new URL(req.url())
    if (req.method() !== 'GET' || url.origin !== base) return route.abort()
    if (req.isNavigationRequest())
      return route.fulfill({ path: 'dist/index.html' })
    if (
      /^\/assets\/[\w.-]+$/.test(url.pathname) ||
      url.pathname === '/favicon.svg'
    )
      return route.fulfill({ path: `dist${url.pathname}` })
    if (
      url.pathname.startsWith('/api/') ||
      url.pathname.startsWith('/uploads/')
    )
      return route.continue()
    return route.abort()
  })
  await page.addInitScript(() => {
    window.metrics = { lcp: 0, shift: 0 }
    new PerformanceObserver((list) => {
      for (const e of list.getEntries())
        window.metrics.lcp = Math.round(e.startTime)
    }).observe({ type: 'largest-contentful-paint', buffered: true })
    new PerformanceObserver((list) => {
      for (const e of list.getEntries())
        if (!e.hadRecentInput) window.metrics.shift += e.value
    }).observe({ type: 'layout-shift', buffered: true })
  })
  for (const path of ['/', `/products/${data[0].slug}`]) {
    await page.goto(base + path)
    await page
      .getByText(data[0].title_fa, { exact: true })
      .first()
      .waitFor({ state: 'attached', timeout: 8000 })
    await page.waitForTimeout(1800)
    const m = await page.evaluate(() => ({
      ...window.metrics,
      width: document.documentElement.scrollWidth,
      canonical: document.querySelector('link[rel=canonical]')?.href,
      title: document.title,
    }))
    console.log(path, m)
    assert.equal(m.canonical, page.url())
    assert.ok(m.width <= 391)
    assert.ok(m.lcp > 0)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
