import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { auditLayout } from './layout-audit.mjs'
import { localOrigin } from './origin.mjs'

const origin = localOrigin
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 820 } })
  page.setDefaultTimeout(5500)
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  await page.route('**/*', (route) => {
    const r = route.request()
    return r.method() === 'GET' && new URL(r.url()).origin === origin
      ? route.continue()
      : route.abort()
  })
  const fixture = process.env.CATALOG_FIXTURE === '1'
  const { data } = fixture
    ? {
        data: [
          {
            id: 1,
            title_fa: 'اشتراک نمونه',
            slug: 'trial',
            price_toman: 123000,
            category: 'ai_chat',
            features: [],
          },
        ],
      }
    : await (await page.request.get(`${origin}/api/v1/products`)).json()
  assert.ok(data.length)
  if (process.env.LAYOUT_AUDIT) {
    // Exercise local announcement dismissal before photographing live content.
    await page.goto(origin)
    await page.waitForTimeout(1000)
    const popup = page.locator('[data-announcement]')
    if (await popup.isVisible()) {
      await auditLayout(page, 'live-announcement', errors)
      for (let n = 0; n < 20 && (await popup.isVisible()); n++) {
        await popup.getByRole('button', { name: /متوجه شدم/ }).click()
        await page.waitForTimeout(100)
      }
      await popup.waitFor({ state: 'hidden' })
    }
  }
  for (const p of fixture
    ? []
    : process.env.LAYOUT_AUDIT
      ? data
      : data.slice(0, 3)) {
    await page.goto(`${origin}/products/${p.slug}`)
    await page
      .getByRole('heading', { name: p.title_fa, exact: true })
      .first()
      .waitFor()
    await page.getByText('پیش از خرید', { exact: true }).first().waitFor()
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    )
    await auditLayout(page, `live-product-${p.slug}`, errors)
    console.log('live', p.slug)
  }
  if (process.env.LAYOUT_AUDIT) {
    for (const [section, endpoint] of [
      ['blog', 'articles'],
      ['help', 'help/guides'],
    ]) {
      const {
        data: { items },
      } = await (await page.request.get(`${origin}/api/v1/${endpoint}`)).json()
      assert.ok(items.length)
      await page.goto(`${origin}/${section}`)
      await page.locator(`main a[href^="/${section}/"]`).first().waitFor()
      await auditLayout(page, `live-${section}`, errors)
      for (const row of items) {
        await page.goto(`${origin}/${section}/${encodeURIComponent(row.slug)}`)
        await page.locator('[data-glass="reading"]').waitFor()
        await auditLayout(page, `live-${section}-${row.slug}`, errors)
      }
    }
    for (const path of [
      '/',
      '/category/all',
      '/offers',
      '/best-sellers',
      '/virtual-numbers',
    ]) {
      await page.goto(origin + path)
      await page.locator('main').first().waitFor()
      await page.waitForTimeout(650)
      await auditLayout(page, `live${path}`, errors)
    }
  }
  await page.route('**/api/v1/**', (r) =>
    r.fulfill({ json: { code: 200, data: [] } }),
  )
  const demo = {
    ...data[0],
    slug: 'sample',
    in_stock: true,
    stock_mode: 'manual',
    available_stock: 37,
    stock_display_mode: 'show_exact',
    is_out_of_stock: false,
    comparison_json: '## مقایسه آزمایشی',
    guide_json: '## فعال‌سازی آزمایشی',
    instructions: '## شرایط آزمایشی',
    faqs: [{ question: 'روش استفاده؟', answer: 'راهنما را بخوانید.' }],
    delivery_method_text: 'لینک تبدیل حساب',
    delivery_type: 'instant',
    operating_hours: '10:30 - 20:00',
    image_url: '/favicon.svg',
    icon_url: '/favicon.svg',
    plans: [
      { id: '1', title: 'ماهانه', duration_days: 30, price_toman: 100000 },
      {
        id: '2',
        title: 'سالانه',
        duration_days: 365,
        delivery_type: 'manual_timed',
        price_toman: 900000,
      },
    ],
  }
  await page.route('**/api/v1/products/sample*', (route) =>
    route.fulfill({ json: { code: 200, data: demo } }),
  )
  await page.goto(`${origin}/products/sample`)
  await page.getByRole('navigation', { name: 'بخش‌های محصول' }).waitFor()
  for (const id of [
    'faq',
    'comparison',
    'activation',
    'instructions',
    'reviews',
    'product-options',
  ]) {
    assert.equal((await page.locator(`a[href="#${id}"]`).count()) > 0, true, id)
    assert.equal(await page.locator(`#${id}`).count(), 1)
  }
  const checkout = page.locator('#product-options')
  const amount = checkout.locator('[data-product-price]')
  await amount.getByText('۳۷ عدد موجود', { exact: true }).waitFor()
  await checkout.locator('dl').getByText('تحویل آنی', { exact: true }).waitFor()
  assert.equal(await checkout.getByText('10:30 - 20:00').count(), 0)
  assert.equal(await checkout.getByText('اعلام نشده').count(), 0)
  for (const width of [320, 768, 1280, 390]) {
    await page.setViewportSize({ width, height: 820 })
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    )
  }
  const guide = page.getByRole('region', { name: 'راهنمای انتخاب' })
  const annual = guide.getByRole('button', { name: 'سالانه' })
  await annual.click()
  assert.equal(await annual.getAttribute('aria-pressed'), 'true')

  assert.ok(
    await guide
      .locator('table')
      .evaluate((t) => t.scrollWidth <= t.clientWidth + 1),
  )
  await checkout
    .locator('dl')
    .getByText('با هماهنگی اپراتور', { exact: true })
    .waitFor()
  await checkout.getByText('10:30 - 20:00', { exact: true }).waitFor()
  await checkout.getByText('لینک تبدیل حساب', { exact: true }).waitFor()
  await checkout.getByRole('button', { name: /ماهانه/ }).click()
  await checkout.locator('dl').getByText('تحویل آنی', { exact: true }).waitFor()
  assert.equal(await annual.getAttribute('aria-pressed'), 'false')
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  )
  const editor = {
    ...demo,
    slug: 'editor',
    plans: undefined,
    faqs: undefined,
    plans_json: JSON.stringify(demo.plans),
    faq_json: JSON.stringify(demo.faqs),
    guide_json: JSON.stringify([
      { step_number: 1, title: 'مراحل نمونه', description: 'توضیح آزمایشی' },
    ]),
    comparison_json: JSON.stringify({
      columns: [{ key: 'test', title: 'نمونه' }],
      features: [{ name: 'تعداد نمونه', values: { test: 'یک' } }],
    }),
  }
  await page.route('**/api/v1/products/editor*', (r) =>
    r.fulfill({ json: { code: 200, data: editor } }),
  )
  await page.goto(new URL('/products/editor', origin).href)
  await page.locator('#activation').getByText('مراحل نمونه').waitFor()
  await page.locator('#comparison').getByText('تعداد نمونه').waitFor()
  await page.locator('#faq').getByText('روش استفاده؟').waitFor()
  await annual.click()
  await page.route('**/api/v1/products?*', (route) =>
    route.fulfill({
      json: {
        code: 200,
        data: [
          demo,
          {
            ...demo,
            id: 2,
            slug: 'family',
            delivery_method_text: 'دعوت به خانواده',
          },
        ],
      },
    }),
  )
  assert.equal(
    await page.getByRole('region', { name: 'محصولات مشابه' }).count(),
    0,
  )
  await page.route('**/api/v1/products/selected*', (r) =>
    r.fulfill({
      json: {
        code: 200,
        data: {
          ...demo,
          id: 'selected',
          slug: 'selected',
          storefront: {
            related_ids: ['2', '2', 'missing'],
            suppliers: ['تأمین اول', 'تأمین دوم'],
          },
        },
      },
    }),
  )
  await page.goto(new URL('/products/selected', origin).href)
  const related = page.getByRole('region', { name: 'محصولات مشابه' })
  await related.locator('.shop-product').first().waitFor()
  assert.equal(await related.locator('.shop-product').count(), 1)
  assert.ok(await related.locator('a[href="/products/family"]').count())
  assert.equal(await page.getByText(/تأمین اول|تأمین دوم/).count(), 0)
  await page.goto(origin)
  const filters = page.getByRole('group', { name: 'فیلتر روش تحویل' })
  await filters.getByRole('button', { name: 'دعوت به خانواده' }).click()
  assert.equal(await page.locator('#products-catalog .shop-product').count(), 1)
  await filters.getByText('همه', { exact: true }).click()
  assert.equal(await page.locator('#products-catalog .shop-product').count(), 2)
  for (const width of [320, 725, 856, 1280, 390]) {
    await page.setViewportSize({ width, height: 894 })
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    )
  }
  const card = page
    .locator('#products-catalog .shop-product')
    .filter({ has: page.locator('a[href="/products/sample"]') })
  await card.getByRole('combobox').selectOption('2')
  await card.locator('a[href="/products/sample"]').last().click()
  await checkout
    .locator('dl')
    .getByText('با هماهنگی اپراتور', { exact: true })
    .waitFor()
  assert.equal(await annual.getAttribute('aria-pressed'), 'true')
  await page.goto(new URL('/category/all', origin).href)
  await page.getByLabel('شیوه تحویل').selectOption('activation')
  await page
    .locator('span')
    .filter({ hasText: 'لینک تبدیل حساب' })
    .first()
    .waitFor()
  assert.equal(await page.locator('a[href="/products/family"]').count(), 0)
  await page
    .locator('span')
    .filter({ hasText: 'لینک تبدیل حساب' })
    .first()
    .scrollIntoViewIfNeeded()
  const resized = await page.evaluate(async () => {
    const { prepareImage } = await import('/src/lib/media.ts')
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 512
    const png = await new Promise((resolve) => canvas.toBlob(resolve))
    const file = await prepareImage(
      new File([png], 'logo.png', { type: 'image/png' }),
      'icon',
    )
    const bitmap = await createImageBitmap(file)
    return [bitmap.width, bitmap.height, file.type]
  })
  assert.deepEqual(resized, [256, 256, 'image/webp'])
  await page.waitForTimeout(420)
  await page.screenshot({ path: 'node_modules/.cache/catalog.jpg' })
  let alert
  await page.route('**/api/v1/products/unavailable*', (r) =>
    r.fulfill({
      json: {
        code: 200,
        data: {
          ...demo,
          stock_mode: 'out_of_stock',
          available_stock: 0,
          required_customer_input: 'telegram_username',
        },
      },
    }),
  )
  await page.route('**/api/v1/stock-alerts', (r) => {
    alert = r.request().postDataJSON()
    return r.fulfill({ json: { code: 200, data: { success: true } } })
  })
  await page.goto(`${origin}/products/unavailable`)
  await checkout.getByText(/شناسهٔ تلگرام بدون رمز عبور/).waitFor()
  await page.getByRole('button', { name: 'موجود شد به من اطلاع بده' }).click()
  const dialog = page.getByRole('dialog', { name: 'اطلاع از موجودی' })
  await dialog.getByLabel(/شماره موبایل/).fill('۰۹۰۰۰۰۰۰۰۰۰')
  await dialog.getByRole('button', { name: 'ثبت اطلاع‌رسانی موجودی' }).click()
  await dialog.getByText('درخواست شما ثبت شد!').waitFor()
  assert.equal(alert.mobile, '09000000000')
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
