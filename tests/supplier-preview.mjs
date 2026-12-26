import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { localOrigin } from './origin.mjs'

const dir = 'node_modules/.cache/suppliers'
mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 735, height: 894 } })
  page.setDefaultTimeout(9000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const products = Array.from({ length: 2 }, (_, i) => ({
    id: i + 1,
    title: `Studio Plus · ${i + 1} Month`,
    title_fa: 'اشتراک یک‌ماهه استودیو',
    storefront: {
      suppliers: i ? [] : ['سپهر', 'Atlas', 'آبان', ' Atlas ', ''],
    },
    slug: `trial-${i}`,
    price_toman: 123000 + i * 10000,
    in_stock: true,
    available_stock: 6,
    stock_mode: 'always_in_stock',
    features: [],
    badges_json: JSON.stringify([
      'گارانتی اصالت',
      'تحویل ۱ ثانیه‌ای',
      'گارانتی اصالت',
      false,
    ]),
    delivery_mode: 'INSTANT_ACCOUNT',
  }))
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url())
    if (url.origin !== localOrigin || route.request().method() !== 'GET')
      return route.abort()
    if (!url.pathname.startsWith('/api/')) return route.continue()
    const data = url.pathname.endsWith('/products')
      ? products
      : url.pathname.endsWith('/products/trial-0')
        ? products[0]
        : url.pathname.endsWith('/theme')
          ? { site_name_fa: 'فروشگاه نمونه' }
          : []
    return route.fulfill({ json: { code: 200, data } })
  })

  for (const mode of ['light', 'dark']) {
    await page.goto(localOrigin)
    await page.evaluate((m) => localStorage.setItem('anahix-theme', m), mode)
    for (const width of [320, 390, 735, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      for (const [kind, path] of [
        ['summary', '/'],
        ['list', '/products/trial-0'],
      ]) {
        await page.goto(localOrigin + path)
        const box = page.locator(`[data-suppliers="${kind}"]`).first()
        await box.waitFor()
        await page.evaluate(() => document.fonts.ready)
        assert.equal(
          await page
            .locator('html')
            .evaluate((el) => el.classList.contains('dark')),
          mode === 'dark',
        )
        assert.equal(await box.locator('bdi').count(), kind === 'list' ? 3 : 2)
        assert.ok(
          await box.evaluate(
            (el) =>
              el.scrollWidth <= el.clientWidth + 1 &&
              document.documentElement.scrollWidth <= innerWidth,
          ),
        )
        if (width === 390) {
          const target =
            kind === 'summary'
              ? page
                  .locator('.shop-product')
                  .filter({ has: page.locator('[data-suppliers]') })
                  .first()
              : box
          await target.evaluate((el) => el.scrollIntoView({ block: 'center' }))
          await page.waitForTimeout(500)
          await target.screenshot({
            path: `${dir}/${mode}-${kind}.png`,
            animations: 'disabled',
          })
        }
      }
    }
  }
  assert.deepEqual(errors, [])
  console.log('supplier preview passed')
} finally {
  await browser.close()
}
