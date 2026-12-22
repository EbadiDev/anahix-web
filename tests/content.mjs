import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { localOrigin } from './origin.mjs'
import { customer } from './panel-data.mjs'

const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  page.setDefaultTimeout(7000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const demo = {
    slug: 'demo',
    name: 'Testing',
    name_fa: 'آزمایشی',
    category: 'آموزش',
    total_qty: 7,
    min_price_toman: 18000,
  }
  const country = {
    country: 'demo',
    country_code: 'us',
    country_name_fa: 'نمونه',
    country_name: 'Sample',
    total_stock: 7,
    default_operator: 'empty',
    operators: [
      { operator: 'empty', count: 0, price_toman: 10000 },
      { operator: 'live', count: 7, price_toman: 18000 },
    ],
  }
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url())
    if (url.origin !== localOrigin || route.request().method() !== 'GET')
      return route.abort()
    if (!url.pathname.startsWith('/api/')) return route.continue()
    const data = url.pathname.endsWith('/auth/me')
      ? customer
      : url.pathname.endsWith('/theme')
        ? { site_name_fa: 'فروشگاه نمونه' }
        : url.pathname.endsWith('/services')
          ? [
              demo,
              { ...demo, name_fa: 'بدون موجودی', slug: 'other', total_qty: 0 },
            ]
          : url.pathname.endsWith('/countries')
            ? [country]
            : []
    return route.fulfill({ json: { code: 200, data } })
  })
  await page.addInitScript((user) => {
    localStorage.setItem('anahix_customer_token', 'fixture-only')
    localStorage.setItem('anahix_customer_user', JSON.stringify(user))
    localStorage.setItem(
      'anahix_wishlist_local',
      JSON.stringify(
        ['article', 'guide'].map((target_type) => ({
          target_type,
          target_id: 'demo',
          title: 'عنوان آزمایشی',
          image_url: '/favicon.svg',
        })),
      ),
    )
  }, customer)
  const check = async () =>
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    )
  for (const [width, mode] of [
    [360, 'light'],
    [1280, 'dark'],
  ]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto(localOrigin)
    await page.evaluate((m) => localStorage.setItem('anahix-theme', m), mode)
    await page.goto(`${localOrigin}/profile?tab=favorites`)
    for (const label of ['مقاله وبلاگ', 'آموزش و راهنما']) {
      const badge = page.getByText(label, { exact: true }).first().locator('..')
      await badge.waitFor()
      await badge.scrollIntoViewIfNeeded()
      await page.waitForTimeout(350)
      assert.equal(
        await page.evaluate(() =>
          document.documentElement.classList.contains('dark'),
        ),
        mode === 'dark',
      )
      const ratio = await badge.evaluate((el) => {
        const style = getComputedStyle(el)
        const ctx = document.createElement('canvas').getContext('2d')
        function luminance(color) {
          ctx.clearRect(0, 0, 1, 1)
          ctx.fillStyle = color
          ctx.fillRect(0, 0, 1, 1)
          const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data
          if (a !== 255) throw Error('transparent')
          const conv = (x) =>
            x <= 10 ? x / 3294.6 : ((x / 255 + 0.055) / 1.055) ** 2.4
          return conv(r) * 0.2126 + conv(g) * 0.7152 + conv(b) * 0.0722
        }
        const fg = luminance(style.color),
          bg = luminance(style.backgroundColor)
        return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05)
      })
      console.log(label, mode, ratio.toFixed(2))
      assert.ok(ratio >= 4.5)
    }
    await check()
    for (const section of ['blog', 'help']) {
      await page.goto(`${localOrigin}/${section}`)
      const field = page.locator('main input').first()
      await field.fill('نمونه')
      await page.getByText('پاک کردن جستجو و فیلترها', { exact: true }).click()
      await page.waitForTimeout(400)
      assert.equal(await field.inputValue(), '')
      await check()
    }
    await page.goto(`${localOrigin}/virtual-numbers`)
    await page.getByText('بدون موجودی', { exact: true }).waitFor()
    await page.getByText('فقط موجود', { exact: true }).click()
    await page
      .getByText('بدون موجودی', { exact: true })
      .waitFor({ state: 'hidden' })
    await page.getByText('انتخاب کشور', { exact: true }).click()
    const select = page.getByLabel('انتخاب اپراتور')
    assert.equal(await select.inputValue(), 'live')
    await check()
    await select.selectOption('empty')
    await page.getByRole('button', { name: 'ناموجود', exact: true }).waitFor()
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
