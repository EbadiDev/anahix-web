import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { localOrigin } from './origin.mjs'

const dir = 'node_modules/.cache/guest'
mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  page.setDefaultTimeout(6000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/*', (r) => {
    const url = new URL(r.request().url())
    if (url.origin !== localOrigin || r.request().method() !== 'GET')
      return r.abort()
    if (!url.pathname.startsWith('/api/')) return r.continue()
    return r.fulfill({
      json: {
        code: 200,
        data: url.pathname.endsWith('/auth/me')
          ? null
          : url.pathname.endsWith('/theme')
            ? { site_name_fa: 'فروشگاه نمونه' }
            : [],
      },
    })
  })
  const colors = (loc) =>
    loc.evaluate((el) => {
      const css = getComputedStyle(el)
      return [css.backgroundColor, css.color, css.borderRadius]
    })
  const cta = page.getByRole('button', { name: 'ورود یا ثبت‌نام فوری' })
  const header = page
    .locator('header')
    .getByRole('button', { name: 'ورود', exact: true })
    .first()
  await page.goto(localOrigin)
  for (const mode of ['dark', 'light']) {
    await page.evaluate((value) => {
      localStorage.setItem('anahix-theme', value)
      localStorage.setItem('anahix_customer_token', 'expired-fixture')
    }, mode)
    await page.goto(`${localOrigin}/profile?tab=reviews`)
    await cta.waitFor()
    await page.evaluate(() => document.fonts.ready)
    for (const width of [695, 320, 390, 735, 1024, 1440]) {
      await page.setViewportSize({ width, height: 894 })
      await page.mouse.move(1, 1)
      await page.waitForTimeout(350)
      assert.equal(
        await page.evaluate(() =>
          document.documentElement.classList.contains('dark'),
        ),
        mode === 'dark',
      )
      if (width === 695) {
        await page.screenshot({ path: `${dir}/${mode}.png` })
        console.log(mode, await colors(cta), await colors(header))
      }
      assert.deepEqual(await colors(cta), await colors(header))
      assert.ok(
        await cta.evaluate(
          (el) =>
            el.offsetHeight >= 44 &&
            el.scrollWidth <= el.clientWidth + 1 &&
            document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      )
      await header.hover()
      await page.waitForTimeout(350)
      const hover = await colors(header)
      await cta.hover()
      await page.waitForTimeout(350)
      assert.deepEqual(await colors(cta), hover)
    }
    await cta.focus()
    await page.keyboard.press('Enter')
    await page.getByRole('dialog', { name: 'ورود و ثبت‌نام' }).waitFor()
    await page.setViewportSize({ width: 390, height: 760 })
    await page.goto(localOrigin)
    await page
      .getByRole('button', { name: 'سبد خرید', exact: true })
      .first()
      .click()
    const cart = page.getByRole('dialog', { name: 'سبد خرید' })
    await cart.getByText('سبد خرید شما در حال حاضر خالی است').waitFor()
    await page.waitForTimeout(400)
    const ratios = await cart
      .locator('h4 + p, h4:has(+ p)')
      .evaluateAll((nodes) => {
        function luminance(rgb) {
          const ctx = document.createElement('canvas').getContext('2d')
          ctx.fillStyle = rgb
          ctx.fillRect(0, 0, 1, 1)
          const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data)
            .map((n) => Number(n) / 255)
            .map((n) =>
              n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4,
            )
          return r * 0.2126 + g * 0.7152 + b * 0.0722
        }
        return nodes.map((el) => {
          let parent = el
          while (
            parent &&
            getComputedStyle(parent).backgroundColor === 'rgba(0, 0, 0, 0)'
          )
            parent = parent.parentElement
          const bg = luminance(getComputedStyle(parent).backgroundColor)
          const fg = luminance(getComputedStyle(el).color)
          return (Math.max(bg, fg) + 0.05) / (Math.min(bg, fg) + 0.05)
        })
      })
    console.log(mode, 'empty cart contrast', ratios)
    assert.ok(ratios.length >= 2 && ratios.every((r) => r >= 4.5 && r <= 21))
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
