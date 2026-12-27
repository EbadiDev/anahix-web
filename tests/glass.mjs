import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { localOrigin } from './origin.mjs'
import { customer } from './panel-data.mjs'

const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 760 } })
  if (process.env.CATALOG_FIXTURE === '1') {
    await page.route('**/api/v1/**', (r) =>
      r.fulfill({
        json: {
          code: 200,
          data: new URL(r.request().url()).pathname.endsWith('/products')
            ? [
                {
                  id: 1,
                  title_fa: 'اشتراک نمونه',
                  slug: 'trial',
                  price_toman: 123000,
                  category: 'ai_chat',
                  features: [],
                  in_stock: true,
                  stock_mode: 'always_in_stock',
                },
              ]
            : [],
        },
      }),
    )
  }
  await page.route('**/api/v1/announcements', (r) =>
    r.fulfill({ json: { code: 200, data: [] } }),
  )
  await page.route('**/api/v1/banners', (r) =>
    r.fulfill({
      json: {
        code: 200,
        data: ['catalog_top', 'catalog_after'].map((position, id) => ({
          id: String(id),
          position,
          title: 'آزمون بنر',
          image_url: '/missing.png',
          button_text: 'دیدن',
          link_url: id ? 'javascript:void(0)' : '/offers',
        })),
      },
    }),
  )
  await page.goto(localOrigin)
  const top = page.locator('[data-slot="catalog_top"]')
  await top.waitFor()
  assert.equal(await top.locator('a').getAttribute('href'), '/offers')
  assert.equal(await page.locator('[data-slot="catalog_after"] a').count(), 0)
  assert.deepEqual(
    await page
      .locator('[data-slot^=catalog_],#products-catalog')
      .evaluateAll((rows) => rows.map((row) => row.id || row.dataset.slot)),
    ['catalog_top', 'products-catalog', 'catalog_after'],
  )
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
  const search = page.locator('search button:has(svg.lucide-search)').first()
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

  const account = { ...customer, avatar_url: '/missing-avatar.png' }
  await page.route('**/api/v1/system/theme*', (r) =>
    r.fulfill({
      json: {
        code: 200,
        data: {
          site_name_fa: 'فروشگاه آزمایشی',
          site_logo_url: '/missing-logo.png',
        },
      },
    }),
  )
  await page.route('**/missing-*.png', (r) =>
    r.fulfill({ status: 404, body: '' }),
  )
  await page.route('**/api/v1/auth/me', (r) =>
    r.fulfill({ json: { code: 200, data: account } }),
  )
  await page.route('**/api/v1/payments', (r) =>
    r.fulfill({ json: { code: 200, data: [] } }),
  )
  await page.evaluate((u) => {
    localStorage.setItem('anahix_customer_token', 'fixture-only')
    localStorage.setItem('anahix_customer_user', JSON.stringify(u))
  }, account)
  await page.setViewportSize({ width: 1091, height: 894 })
  await page.goto(localOrigin)
  for (let i = 0; i < 2; i++) {
    for (const label of ['منوی حساب کاربری', 'اعلان‌ها و اطلاعیه‌ها']) {
      const button = page
        .getByRole('button', { name: label, exact: true })
        .first()
      await button.click({ timeout: 5000 })
      const menu = page.locator('header .bg-popover:visible').last()
      await menu.waitFor({ timeout: 4000 })
      await page.waitForTimeout(400)
      assert.equal(
        await menu.getByText('موجودی کیف پول:', { exact: true }).count(),
        0,
      )
      const bg = await menu.evaluate(
        (el) => getComputedStyle(el).backgroundColor,
      )
      assert.match(bg, /^rgb[(]/)
      assert.equal(
        await menu.evaluate((el) => getComputedStyle(el).backdropFilter),
        'none',
      )
      assert.match(
        await page
          .locator('header.sticky')
          .evaluate((el) => getComputedStyle(el).backdropFilter),
        /^blur[(]20px[)]/,
      )
      const optics = await page.locator('header.sticky').evaluate((el) => {
        const style = getComputedStyle(el)
        return {
          dark: document.documentElement.classList.contains('dark'),
          alpha: style.getPropertyValue('--lens-alpha').trim(),
          reflection: style.backgroundImage,
          rtl: style.direction,
        }
      })
      assert.equal(optics.alpha, optics.dark ? '79%' : '74%')
      assert.equal(optics.rtl, 'rtl')
      assert.match(optics.reflection, /radial-gradient/)
      assert.ok(
        await page
          .locator('.shop-product')
          .evaluateAll(
            (cards) =>
              cards.length > 0 &&
              cards.every(
                (card) => getComputedStyle(card).backdropFilter === 'none',
              ),
          ),
      )
      console.log(label, bg)
      await button.click()
    }
    await page.getByLabel('تغییر تم').first().click()
    await page.waitForTimeout(400)
  }
  assert.equal(await page.locator('header img[src*="missing-"]').count(), 0)
  await page.route('**/api/v1/announcements', (r) =>
    r.fulfill({
      json: {
        code: 200,
        data: [1, 2].map((id) => ({
          id,
          title: `اعلان ${id}`,
          content: 'متن نمونه',
          is_active: true,
          display_type: 'popup_first_load',
          image_url: '/missing-media.png',
        })),
      },
    }),
  )
  await page.setViewportSize({ width: 320, height: 400 })
  await page.goto(localOrigin)
  const popup = page.locator('[data-announcement] [role=dialog]')
  await popup.waitFor()
  await popup.locator('img').waitFor({ state: 'detached' })
  assert.ok(
    await popup.evaluate(
      (el) =>
        el.contains(document.activeElement) &&
        el.scrollWidth <= el.clientWidth + 1,
    ),
  )
  await page.keyboard.press('Escape')
  await popup.getByText('اعلان 2', { exact: true }).waitFor()
  await popup.getByRole('button', { name: 'متوجه شدم', exact: true }).click()
  await popup.waitFor({ state: 'hidden' })
} finally {
  await browser.close()
}
