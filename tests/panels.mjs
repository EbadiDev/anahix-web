import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const base = 'http://127.0.0.1:3001'
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 444, height: 454 } })
page.setDefaultTimeout(4500)
const errors = []
page.on('pageerror', (err) => {
  errors.push(err.message)
  console.log(err.stack?.slice(0, 250))
})
const customer = {
  id: 1,
  full_name: 'کاربر آزمایشی',
  balance_toman: 125000,
  is_admin: true,
}
const report = {
  kpis: {
    total_orders: 24,
    paid_orders: 18,
    total_revenue_toman: 4200000,
    gross_profit_toman: 940000,
    total_customers: 15,
    total_registered_users: 21,
    new_registered_users: 4,
    average_order_value_toman: 233333,
    conversion_rate_percent: 75,
    gross_margin_percent: 22.4,
    store_products_count: 15,
    store_products_revenue: 4000000,
    virtual_numbers_count: 3,
    virtual_numbers_revenue: 200000,
    total_cogs_toman: 3260000,
  },
  time_series: [],
  top_products: [],
  top_countries: [],
}
await page.route('**/*', (route) => {
  const url = new URL(route.request().url())
  if (url.origin !== base) return route.abort()
  if (!url.pathname.startsWith('/api/')) return route.continue()
  const data = url.pathname.endsWith('/auth/me')
    ? customer
    : url.pathname.endsWith('/bi/overview')
      ? report
      : url.pathname.endsWith('/theme')
        ? { site_name_fa: 'آناهیکس', auth_password_enabled: true }
        : []
  return route.fulfill({ json: { code: 200, data } })
})
const shot = async (name) => {
  await page.waitForTimeout(420)
  await page.screenshot({ path: `node_modules/.cache/${name}.jpg` })
}
try {
  await page.goto(base)
  await page.getByRole('button', { name: 'تغییر تم' }).first().click()
  await page.getByRole('button', { name: 'ورود', exact: true }).first().click()
  const dialog = page.getByRole('dialog').first()
  await dialog.waitFor()
  await page.waitForTimeout(650)
  await shot('login')
  for (const width of [444, 320, 390, 768]) {
    await page.setViewportSize({ width, height: 454 })
    const overflow = await dialog.evaluate(
      (el) =>
        el.firstElementChild.scrollWidth - el.firstElementChild.clientWidth,
    )
    console.log(width, overflow)
    if (overflow > 1) errors.push('login overflow')
  }
  await page.evaluate((user) => {
    localStorage.setItem('anahix_customer_token', 'fixture-only')
    localStorage.setItem('anahix_customer_user', JSON.stringify(user))
  }, customer)
  for (const [name, path] of [
    ['profile', '/profile'],
    ['admin', '/admin/dashboard'],
  ]) {
    await page.goto(base + path)
    await page.waitForTimeout(700)
    for (const width of [1280, 390, 320]) {
      await page.setViewportSize({ width, height: 760 })
      if (width !== 320) await shot(name + width)
      if (
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth + 1,
        )
      )
        errors.push(name + width)
    }

    if (name === 'admin') {
      const toggle = page.getByRole('button', { name: 'باز کردن منوی مدیریت' })
      await toggle.click()
      const menu = page.getByRole('dialog', { name: 'منوی مدیریت' })
      await menu.waitFor()
      await menu.getByRole('textbox').fill('فروش')
      await page.waitForTimeout(350)
      assert.equal(await menu.getByTitle('تقویم رویدادها').count(), 0)
      await page.keyboard.press('Escape')
      await menu.waitFor({ state: 'hidden' })
      await page.setViewportSize({ width: 1280, height: 800 })
      const links = page
        .locator('aside button[title]')
        .filter({ hasNotText: 'خروج' })
      const titles = await links.evaluateAll((items) =>
        items
          .map((item) => item.title)
          .filter(
            (x) =>
              !x.includes('خروج') &&
              !x.includes('جستجو') &&
              !x.includes('پاک کردن'),
          ),
      )
      assert.equal(titles.length, 12)
      for (const title of titles) {
        await page
          .locator('aside')
          .getByTitle(title, { exact: true })
          .first()
          .click()
        await page.waitForTimeout(500)
        console.log(title, page.url().split('?').pop())
      }
    }
    if (name === 'profile') {
      const tabs = page.getByLabel('انتخاب بخش حساب')
      const options = await tabs
        .locator('option')
        .evaluateAll((items) => items.map((item) => item.value))
      assert.ok(options.length >= 12)
      for (const id of options) {
        await tabs.selectOption(id)
        await page.waitForTimeout(160)
        if (
          await page.evaluate(
            () => document.documentElement.scrollWidth > innerWidth + 1,
          )
        )
          errors.push(id)
      }
      console.log('profile tabs', options.length)
    }
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
