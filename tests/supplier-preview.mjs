import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { localOrigin } from './origin.mjs'
import { customer } from './panel-data.mjs'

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
    const data = url.pathname.endsWith('/auth/me')
      ? customer
      : url.pathname.endsWith('/providers/settings')
        ? [
            {
              key: 'example',
              name_fa: 'ربات نمونه',
              enabled: false,
              has_api_key: false,
              base_url: 'https://example.org',
            },
            { key: 'second', name_fa: 'دوم', has_api_key: false },
          ]
        : url.pathname.endsWith('/topups')
          ? [
              {
                id: 1,
                created_by: url.pathname.includes('/second/')
                  ? 'SecondLedger'
                  : 'FirstLedger',
              },
            ]
          : url.pathname.endsWith('/products')
            ? products
            : url.pathname.endsWith('/products/trial-0')
              ? products[0]
              : url.pathname.endsWith('/theme')
                ? { site_name_fa: 'فروشگاه نمونه' }
                : []
    return route.fulfill({ json: { code: 200, data } })
  })

  const widths = [320, 390, 735, 1024, 1440]
  for (const mode of ['light', 'dark']) {
    await page.goto(localOrigin)
    await page.evaluate(
      ({ mode, product, customer }) => {
        localStorage.setItem('anahix-theme', mode)
        localStorage.setItem('anahix_customer_token', 'fixture-only')
        localStorage.setItem('anahix_customer_user', JSON.stringify(customer))
        localStorage.setItem(
          'anahix_cart_state',
          JSON.stringify({ items: [{ product, quantity: 1 }] }),
        )
      },
      { mode, product: products[0], customer },
    )
    for (const path of [
      '/',
      '/products/trial-0',
      '/admin/dashboard?tab=delivery',
    ]) {
      await page.goto(localOrigin + path)
      const admin = path.startsWith('/admin')
      if (admin) {
        const file = page.getByLabel('انتخاب راهنمای تأمین')
        await file.waitFor()
        if (process.env.PROVIDER_GUIDE) {
          await file.setInputFiles(process.env.PROVIDER_GUIDE)
          await page
            .getByRole('region', { name: 'راهنمای خصوصی تأمین' })
            .locator('li')
            .nth(11)
            .waitFor()
          await page.getByText('بستن راهنما').click()
        }
        await page.getByText('FirstLedger').waitFor({ state: 'attached' })
        await page.getByLabel('منبع محصولات ذخیره‌شده').selectOption('second')
        await page.getByText('SecondLedger').waitFor({ state: 'attached' })
        assert.equal(await page.getByText('FirstLedger').count(), 0)
        const upload = (data) =>
          file.setInputFiles({
            name: 'guide.json',
            mimeType: 'application/json',
            buffer: Buffer.from(JSON.stringify(data)),
          })
        await upload([
          { id: 'bad', name: 'Test', note: 'test', api_key: 'invalid' },
        ])
        await page.getByText(/فایل معتبر نیست/).waitFor()
        await upload([
          {
            id: 'example',
            name: 'Example',
            note: 'Test',
            endpoint: 'https://example.com',
          },
          { id: 'other', name: 'Other', note: 'Other' },
        ])
        await page.getByText(/آدرس تنظیم‌شده/).waitFor()
        await page.getByText('فقط خارج از فهرست سرور').click()
        assert.equal(
          await page.getByText('Example', { exact: true }).count(),
          0,
        )
        await page.getByText('فقط خارج از فهرست سرور').click()
      } else {
        await page
          .locator(path === '/' ? '.shop-product' : 'h1')
          .first()
          .waitFor()
        await page
          .getByText('اشتراک یک‌ماهه استودیو', { exact: false })
          .first()
          .waitFor()
        assert.doesNotMatch(
          await page.locator('body').innerText(),
          /سپهر|Atlas|آبان/,
        )
        assert.doesNotMatch(
          await page.evaluate(() => localStorage.getItem('anahix_cart_state')),
          /suppliers|Atlas/,
        )
      }
      for (const width of widths) {
        await page.setViewportSize({ width, height: 875 })
        await page.waitForTimeout(250)
        assert.equal(
          await page.evaluate(() =>
            document.documentElement.classList.contains('dark'),
          ),
          mode === 'dark',
        )
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
          path + width,
        )
        if (admin && width === 390)
          await page
            .getByRole('region', { name: 'راهنمای خصوصی تأمین' })
            .screenshot({ path: `${dir}/${mode}.png` })
      }
      if (admin) {
        await page.getByText('بستن راهنما').click()
        assert.equal(
          await page.getByText('Example', { exact: true }).count(),
          0,
        )
      }
    }
  }
  assert.deepEqual(errors, [])
  console.log('Supplier visibility and admin directory passed')
} finally {
  await browser.close()
}
