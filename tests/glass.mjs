import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { localOrigin } from './origin.mjs'

const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 760 } })
  await page.route('**/api/v1/announcements', (r) =>
    r.fulfill({ json: { code: 200, data: [] } }),
  )
  await page.goto(localOrigin)
  const card = page.locator('#products-catalog .shop-product').first()
  await card.waitFor()
  for (const width of [320, 390, 768, 1091, 1440]) {
    await page.setViewportSize({ width, height: 760 })
    await card.evaluate((el) => el.scrollIntoView({ block: 'start' }))
    await page.waitForTimeout(500)
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    )
    assert.ok(await card.evaluate((e) => e.scrollWidth <= e.clientWidth + 1))
    if (width === 390 || width === 1091)
      await page.screenshot({
        path: `node_modules/.cache/store-${width}.jpg`,
      })
  }
  await page.goto(`${localOrigin}/category/ai_chat`)
  const search = page.locator('form button:has(svg.lucide-search)').first()
  await search.scrollIntoViewIfNeeded()
  for (let i = 0; i < 2; i++) {
    await page.waitForTimeout(400)
    assert.ok(
      await search.evaluate((e) => {
        const r = e.getBoundingClientRect()
        return e.contains(
          document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2),
        )
      }),
    )
    await page.getByLabel('تغییر تم').first().click()
  }
} finally {
  await browser.close()
}
