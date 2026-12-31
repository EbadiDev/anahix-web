import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { localOrigin } from './origin.mjs'

const base = {
  title_fa: 'Notion Business 1 Year (NW)',
  price_toman: 5320500,
  delivery_type: 'instant',
  delivered_payload_type: 'license_code',
  available_stock: 6,
  stock_mode: 'manual',
  stock_display_mode: 'show_exact',
  rating_average: 5,
}
const catalog = [
  base,
  {
    ...base,
    title_fa: 'اشتراک ویژه با انتخاب زمان تحویل',
    rating_average: 0,
    plans: [
      {
        id: 'a',
        title: 'یک ماهه',
        price_toman: 125000,
        delivery_type: 'instant',
      },
      {
        id: 'b',
        title: 'یک ساله',
        price_toman: 950000,
        delivery_type: 'manual_timed',
      },
    ],
  },
  {
    ...base,
    title_fa: 'محصول با وضعیت سفارشی',
    stock_display_mode: 'custom_text',
    custom_stock_text: 'آماده ارسال',
    warranty_text: 'تا پایان دوره',
    badges_json: '["ویژه","محبوب"]',
  },
  {
    ...base,
    title_fa: 'اشتراک ناموجود',
    available_stock: 0,
    out_of_stock_text: 'اتمام ظرفیت',
  },
].map((p, i) => ({ ...p, id: i + 1, slug: `trial-${i}` }))
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  page.setDefaultTimeout(6000)
  await page.route('**/*', (r) => {
    const url = new URL(r.request().url())
    if (url.origin !== localOrigin) return r.abort()
    if (!url.pathname.startsWith('/api/')) return r.continue()
    return r.fulfill({
      json: {
        code: 200,
        data: url.pathname.endsWith('/products') ? catalog : [],
      },
    })
  })
  await page.addInitScript(() => localStorage.setItem('anahix-theme', 'light'))
  await page.goto(localOrigin)
  const cards = page.locator('#products-catalog .shop-product')
  const plans = cards.filter({ has: page.getByRole('combobox') })
  await plans.waitFor()
  await plans.getByRole('combobox').selectOption('b')
  await plans.getByText('با هماهنگی اپراتور').waitFor()
  assert.match(await plans.innerText(), /۹۵۰.۰۰۰/)
  assert.equal(await plans.locator('.lucide-star').count(), 0)
  await cards.getByText('آماده ارسال').first().waitFor()
  await cards.getByText('اتمام ظرفیت').first().waitFor()
  for (const width of [320, 390, 576, 768, 1024, 1320]) {
    await page.setViewportSize({ width, height: 900 })
    assert.ok(
      await cards.evaluateAll((list) =>
        list.every((c) => c.scrollWidth <= c.clientWidth + 1),
      ),
      String(width),
    )
    if (process.env.REVIEW_CARD && width === 1320) {
      await page.waitForTimeout(600)
      await page
        .locator('#products-catalog')
        .screenshot({ path: 'node_modules/.cache/cards-review.png' })
    }
  }
} finally {
  await browser.close()
}
