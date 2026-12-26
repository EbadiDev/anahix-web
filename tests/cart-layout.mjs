import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { localOrigin } from './origin.mjs'

const dir = 'node_modules/.cache/layout'
mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 735, height: 894 } })
  page.setDefaultTimeout(9000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const products = Array.from({ length: 5 }, (_, i) => ({
    id: i + 1,
    title: `Product ${i}`,
    title_fa: `اشتراک آزمایشی ${i}`,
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
  const wait = (ms) => page.waitForTimeout(ms)
  const cart = page.locator('[data-cart-overlay]')
  const summary = cart.locator('[data-cart-summary]')
  const lines = cart.locator('[data-cart-lines]')
  const open = async () => {
    await page
      .getByRole('button', { name: 'سبد خرید', exact: true })
      .first()
      .click()
    await cart.waitFor()
    await wait(350)
  }
  for (const mode of ['light', 'dark']) {
    await page.goto(localOrigin)
    await page.evaluate(
      ({ products, mode }) => {
        localStorage.setItem('anahix-theme', mode)
        localStorage.setItem(
          'anahix_cart_state',
          JSON.stringify({
            items: products.map((product) => ({ product, quantity: 1 })),
            coupon: null,
          }),
        )
      },
      { products, mode },
    )
    await page.goto(`${localOrigin}/track`)
    await open()
    for (const [width, height] of [
      [320, 560],
      [390, 844],
      [735, 894],
      [844, 390],
      [1023, 768],
      [1024, 768],
      [1440, 900],
    ]) {
      await page.setViewportSize({ width, height })
      await wait(160)
      assert.equal(await summary.isVisible(), width < 1024)
      await lines.evaluate((el) => {
        el.scrollTop = el.scrollHeight
      })
      await wait(200)
      const box = await cart.locator(':scope > .bg-card').boundingBox()
      const list = await lines.boundingBox()
      assert.ok(box.y >= -1 && box.y + box.height <= height + 1)
      assert.ok(
        await lines.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
        String(width),
      )
      if (width < 1024) {
        const foot = await summary.boundingBox()
        assert.ok(
          foot.x >= box.x && foot.x + foot.width <= box.x + box.width + 1,
        )
        assert.ok(
          list.y + list.height <= foot.y + 1 &&
            foot.y + foot.height <= box.y + box.height,
        )
        const last = await lines.locator('[data-quantity]').last().boundingBox()
        assert.ok(last.y + last.height <= foot.y + 1)
        if (width === 735 || width === 320)
          await page.screenshot({ path: `${dir}/cart-${mode}-${width}.png` })
        await summary.getByRole('button').click()
        const back = cart.getByRole('button', { name: 'بازگشت به اقلام' })
        await back.waitFor()
        assert.equal(await summary.isVisible(), false)
        await back.click()
        await summary.waitFor()
      }
    }
    await page.keyboard.press('Escape')
    await page.setViewportSize({ width: 735, height: 894 })
    await page.goto(localOrigin)
    const card = page.locator('.shop-product').first()
    await card.waitFor()
    await card.scrollIntoViewIfNeeded()
    assert.equal(await card.locator('[data-product-badge]').count(), 2)
    for (const icon of ['shield-check', 'zap'])
      assert.equal(await card.locator(`.lucide-${icon}`).count(), 1)
    for (const action of ['remove', 'increase']) {
      const button = card.locator(`[data-action=${action}]`)
      const inside = await button.evaluate((el) => {
        const control = el.closest('[data-quantity]').getBoundingClientRect()
        const r = el.getBoundingClientRect()
        return r.top >= control.top && r.bottom <= control.bottom
      })
      assert.ok(inside)
      await button.hover()
      await wait(350)
      const colors = await button.evaluate((el) => {
        const css = getComputedStyle(el)
        const rgb = (str) =>
          str
            .match(/[0-9.]+/g)
            .slice(0, 3)
            .map(Number)
        const lum = (str) =>
          rgb(str).reduce((sum, n, i) => {
            const s = n / 255
            return (
              sum +
              [0.2126, 0.7152, 0.0722][i] *
                (s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4)
            )
          }, 0)
        const a = lum(css.color),
          b = lum(css.backgroundColor)
        return {
          ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
          bg: css.backgroundColor,
        }
      })
      console.log(mode, action, colors)
      assert.ok(colors.bg.startsWith('rgb(') && colors.ratio >= 4.5)
      await page.screenshot({ path: `${dir}/${action}-${mode}.png` })
    }
    await card.locator('[data-action=increase]').click()
    await card.locator('[data-action=decrease]').click()
    await card.locator('[data-action=remove]').click()
    await card.locator('[data-quantity]').waitFor({ state: 'detached' })
    await page.goto(`${localOrigin}/products/trial-0`)
    await page
      .locator('[data-product-badge] .lucide-shield-check')
      .first()
      .waitFor()
    await page.locator('[data-product-badge] .lucide-zap').first().waitFor()
    await page.evaluate((products) => {
      const number = {
        ...products[0],
        id: 'vn-demo-country-tier',
        category: 'virtual_number',
        title_fa: 'شمارهٔ آزمایشی',
        stock: 10,
        in_stock: undefined,
      }
      localStorage.setItem(
        'anahix_cart_state',
        JSON.stringify({
          items: [number, ...products.slice(1)].map((product) => ({
            product,
            quantity: 1,
          })),
          coupon: null,
        }),
      )
    }, products)
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto(`${localOrigin}/track`)
    await open()
    assert.equal(await lines.locator('a[href="/virtual-numbers"]').count(), 1)
    assert.equal(
      await lines.getByText('موجودی صفر', { exact: false }).count(),
      0,
    )
    await summary.getByRole('button').click()
    await cart.getByRole('alert').waitFor()
    assert.ok(await summary.isVisible())
    assert.ok(
      await lines.evaluate((el) => el.clientWidth >= el.scrollWidth - 1),
    )
    await lines.locator('[data-action=remove]').first().click()
    await summary.getByText('ادامه به پرداخت', { exact: false }).waitFor()
    await page.keyboard.press('Escape')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
