import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { checkTheme } from './assert-theme.mjs'
import { auditLayout } from './layout-audit.mjs'
import { localOrigin } from './origin.mjs'
import { checkVirtualServicePicker } from './virtual-service-picker.mjs'

const browser = await chromium.launch({ channel: 'chrome' })
const product = {
  id: 1,
  title: 'Demo',
  title_fa: 'اشتراک آزمایشی',
  slug: 'demo',
  price_toman: 125000,
  is_flash_sale: true,
  flash_sale_price_toman: 95000,
  available_stock: 5,
  stock_mode: 'always_in_stock',
  features: [],
}
const paths = [
  '/',
  '/products/demo',
  '/category/all',
  '/offers',
  '/best-sellers',
  '/track',
  '/virtual-numbers',
  '/blog',
  '/help',
  '/help/demo',
  '/blog/demo',
  '/admin/login',
  '/admin',
  '/setup',
  '/payment/callback/payping',
  '/missing',
  '/profile',
  '/admin/dashboard',
]
const failures = []
try {
  const page = await browser.newPage()
  page.on('pageerror', (error) => {
    console.error(error.stack)
    failures.push(error.message)
  })
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url())
    if (url.origin !== localOrigin) return route.abort()
    if (!url.pathname.startsWith('/api/')) return route.continue()
    const data =
      url.pathname === '/api/v1/products'
        ? [product]
        : url.pathname === '/api/v1/products/demo'
          ? product
          : url.pathname.endsWith('/theme')
            ? {
                site_name_fa: 'آناهیکس',
                default_theme: 'graphite',
                hero_typewriter_words: 'AI,Subscription tools',
              }
            : []
    return route.fulfill({ json: { code: 200, msg: 'ok', data } })
  })
  let paymentRequests = 0
  page.on('request', (req) => {
    if (new URL(req.url()).pathname === '/api/v1/payments') paymentRequests++
  })
  for (const path of paths) {
    await page.goto(`${localOrigin}${path}`)
    await page.waitForSelector('#root > *', { timeout: 6000 })
    await page.waitForTimeout(300)
    if (path === '/products/demo') {
      await page.waitForSelector('#route-schema', {
        state: 'attached',
        timeout: 4000,
      })
      assert.equal(
        JSON.parse(await page.locator('#route-schema').textContent()).offers
          .price,
        950000,
      )
      assert.equal(
        await page.locator('meta[property="og:title"]').getAttribute('content'),
        await page.title(),
      )
      assert.equal(
        await page.locator('link[rel=canonical]').getAttribute('href'),
        page.url(),
      )
    }
    if (path === '/blog/demo' || path === '/help/demo')
      await page
        .getByRole('link', { name: 'بازگشت به فهرست' })
        .waitFor({ timeout: 4000 })
    if (path === '/profile' || path === '/admin/dashboard')
      assert.match(
        await page.locator('meta[name=robots]').getAttribute('content'),
        /noindex/,
      )
    if (path === '/') {
      assert.equal(paymentRequests, 0)
      await page.setViewportSize({ width: 360, height: 800 })
      await page.evaluate(() => document.fonts.ready)
      const title = page.locator('h1').first()
      await title.waitFor({ timeout: 5000 })
      const start = await page.locator('#catalog-search').boundingBox()
      await page.waitForFunction(
        () =>
          document.querySelector('h1 .animate-pulse')?.parentElement
            ?.textContent === 'Subscription tools',
        null,
        { timeout: 10000 },
      )
      const end = await page.locator('#catalog-search').boundingBox()
      assert.ok(
        Math.abs(end.y - start.y) < 2,
        'search moved as heading changed',
      )
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.waitForFunction(
        () => !document.querySelector('h1 .animate-pulse'),
        null,
        { timeout: 3000 },
      )
      await page.emulateMedia({ reducedMotion: 'no-preference' })
    }
    await auditLayout(page, path, failures)
    const overflow = []
    for (const width of [320, 360, 390, 430, 768, 1024, 1366, 1440, 1920]) {
      await page.setViewportSize({ width, height: 800 })
      if (width === 390 && path === '/products/demo') {
        const bar = page.getByRole('complementary', { name: 'خلاصه خرید' })
        assert.match(await bar.innerText(), /۹۵/)
        await bar.getByRole('link').click()
        await page.locator('#product-options').waitFor({ timeout: 4000 })
      }
      if (width === 390 && process.env.REVIEW_PATH === path) {
        if (path === '/category/all')
          await page
            .getByText(product.title_fa, { exact: true })
            .first()
            .scrollIntoViewIfNeeded({ timeout: 4000 })
        await page.waitForTimeout(500)
        await page.screenshot({ path: 'node_modules/.cache/review.jpg' })
      }
      const extra = await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      )
      if (extra > 1) overflow.push([width, extra])
    }
    console.log(
      path,
      JSON.stringify(overflow),
      (await page.locator('body').innerText()).slice(0, 35),
    )
    if (overflow.length) failures.push(path)
  }
  await page.route(/\/api\/v1\/products(?:\?.*)?$/, (route) =>
    route.fulfill({ status: 503, json: { code: 503 } }),
  )
  await page.goto(`${localOrigin}/category/all`)
  await page
    .getByRole('alert')
    .filter({ hasText: 'دریافت محصولات انجام نشد' })
    .waitFor({ timeout: 5000 })
  await page.goto(`${localOrigin}/`)
  await page
    .locator('#products-catalog button')
    .last()
    .scrollIntoViewIfNeeded({ timeout: 5000 })
  await page.getByText('فهرست محصولات بارگذاری نشد.').waitFor({ timeout: 5000 })
  await page.unroute(/\/api\/v1\/products(?:\?.*)?$/)
  await page
    .getByRole('button', { name: 'تلاش دوباره', exact: true })
    .click({ timeout: 5000 })
  await page
    .getByText(product.title_fa, { exact: false })
    .first()
    .waitFor({ timeout: 5000 })
  assert.equal(await page.getByText('فهرست محصولات بارگذاری نشد.').count(), 0)
  await page
    .getByRole('button', { name: 'تغییر تم' })
    .first()
    .click({ timeout: 4000 })
  await page.reload()
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'navy')
  assert.equal(await page.getByText('پیشنهادها', { exact: true }).count(), 0)
  assert.equal(
    await page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue('--primary')
        .trim()
        .toLowerCase(),
    ),
    '#193a61',
  )
  assert.equal(
    await page.locator('html').evaluate((el) => el.classList.contains('dark')),
    false,
  )
  await page.evaluate(() => document.fonts.ready.then(() => true))
  assert.equal(
    await page.evaluate(() =>
      document.fonts.check('16px "Vazirmatn Variable"', 'تیم'),
    ),
    true,
  )
  await page.keyboard.press('Control+k')
  const input = page.locator('#catalog-search')
  assert.ok(await input.evaluate((el) => el === document.activeElement))
  const queried = page.waitForRequest(
    (r) => new URL(r.url()).searchParams.get('search') === 'کی',
    { timeout: 4000 },
  )
  await input.fill('كي')
  await queried
  await page
    .getByText('نتایج جستجو برای', { exact: false })
    .first()
    .waitFor({ timeout: 4000 })
  await page.getByRole('button', { name: 'پاک کردن متن جستجو' }).click()
  assert.equal(await input.inputValue(), '')
  await page.setViewportSize({ width: 390, height: 660 })
  await page.goto(`${localOrigin}/products/demo`)
  await page
    .getByRole('button', { name: 'افزودن به سبد خرید', exact: true })
    .first()
    .click({ timeout: 5000 })
  const trigger = page
    .getByRole('button', { name: 'سبد خرید', exact: true })
    .first()
  await trigger.click({ timeout: 4000 })
  const cart = page.getByRole('dialog', { name: 'سبد خرید' })
  await cart.waitFor({ timeout: 4000 })
  await page.keyboard.press('Tab')
  assert.ok(await cart.evaluate((el) => el.contains(document.activeElement)))
  await page.waitForTimeout(400)
  assert.match(
    await page
      .locator('[data-cart-overlay] > .bg-card')
      .evaluate((el) => getComputedStyle(el).backgroundColor),
    /^rgb[(]/,
  )
  if (process.env.REVIEW_PATH === 'cart')
    await page.screenshot({ path: 'node_modules/.cache/review.jpg' })
  await page.keyboard.press('Escape')
  await cart.waitFor({ state: 'hidden', timeout: 4000 })
  assert.ok(await trigger.evaluate((el) => el === document.activeElement))
  await page
    .getByRole('button', { name: 'ورود', exact: true })
    .first()
    .click({ timeout: 4000 })
  await page
    .getByRole('dialog', { name: 'ورود و ثبت‌نام' })
    .waitFor({ timeout: 4000 })
  await page.keyboard.press('Escape')
  await page.route(
    '**/virtual-numbers/services',
    (route) => route.fulfill({ status: 500, body: 'Unavailable' }),
  )
  await page.goto(`${localOrigin}/virtual-numbers`)
  await page
    .getByText('دریافت سرویس‌ها ناموفق بود. دوباره تلاش کنید.')
    .waitFor({ timeout: 5000 })
  const catalog = Array.from({ length: 15 }, (_, i) => ({
    slug: `test${i}`,
    name: `Demo${i}`,
    name_fa: `نمونه ${i}`,
    total_qty: 12,
    min_price_toman: 12500,
  }))
  await page.route('**/virtual-numbers/services', (route) =>
    route.fulfill({ json: { code: 200, data: catalog } }),
  )
  await page.route('**/virtual-numbers/countries?*', (route) =>
    route.fulfill({
      json: {
        code: 200,
        data: [
          {
            country: 'example',
            country_name_fa: 'کشور نمونه',
            country_code: 'XX',
            total_stock: 12,
            default_operator: 'tier1',
            operators: [
              { operator: 'tier1', count: 12, price_toman: 12500 },
              { operator: 'tier2', count: 0, price_toman: 18500 },
            ],
          },
        ],
      },
    }),
  )
  await page.getByRole('button', { name: 'تلاش دوباره', exact: true }).click()
  const rows = page.locator('main article h2 button[aria-expanded]')
  await rows.first().waitFor({ timeout: 5000 })
  assert.equal(await rows.count(), 12)
  await page.getByText('نمایش سرویس‌های بیشتر').click()
  assert.equal(await rows.count(), 15)
  await rows.first().click()
  await page.getByText('کشور نمونه', { exact: true }).waitFor({ timeout: 5000 })
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 })
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth + 1,
      ),
      false,
      `virtual service overflow ${width}`,
    )
  }
  await rows.nth(1).click()
  assert.equal(await rows.first().getAttribute('aria-expanded'), 'false')
  await rows.nth(1).click()
  assert.equal(await page.getByText('کشور نمونه', { exact: true }).count(), 0)
  await page
    .getByRole('textbox', { name: 'جستجوی سرویس', exact: true })
    .fill('Demo14')
  await rows.nth(1).waitFor({ state: 'detached', timeout: 4000 })
  assert.equal(await rows.count(), 1)
  await page.unroute('**/virtual-numbers/services')
  await page.unroute('**/virtual-numbers/countries?*')
  await page.setViewportSize({ width: 390, height: 660 })
  const order = {
    id: 'demo',
    order_no: 'T1',
    status: 'PENDING',
    phone: '+10000000000',
    seconds_remaining: 900,
    service_name_fa: 'آزمایشی',
  }
  await page.evaluate(
    (value) =>
      localStorage.setItem(
        'anahix_customer_virtual_orders',
        JSON.stringify([value]),
      ),
    order,
  )
  let requests = 0
  await page.route('**/virtual-numbers/orders/demo', async (route) => {
    requests++
    await new Promise((resolve) => setTimeout(resolve, 2200))
    await route.fulfill({
      json: {
        code: 200,
        data: {
          ...order,
          status: 'RECEIVED',
          sms_code: '123456',
          seconds_remaining: 896,
        },
      },
    })
  })
  await page.goto(`${localOrigin}/virtual-numbers`)
  await page
    .getByText('123456', { exact: true })
    .first()
    .waitFor({ timeout: 7000 })
  assert.equal(requests, 1)
  if (process.env.REVIEW_PATH === 'sms')
    await page.screenshot({ path: 'node_modules/.cache/review.jpg' })
  const customer = {
    id: 1,
    email: 'test@example.invalid',
    balance_toman: 0,
    is_admin: false,
  }
  await page.route('**/api/v1/auth/me', (route) =>
    route.fulfill({ json: { code: 200, data: customer } }),
  )
  await page.evaluate((user) => {
    localStorage.setItem('anahix_customer_token', 'fixture-only')
    localStorage.setItem('anahix_customer_user', JSON.stringify(user))
  }, customer)
  await page.goto(`${localOrigin}/profile?tab=numbers`)
  await page
    .getByText('123456', { exact: false })
    .first()
    .waitFor({ timeout: 4500 })
  await page
    .getByText('123456', { exact: false })
    .first()
    .scrollIntoViewIfNeeded()
  await page.waitForTimeout(400)
  if (process.env.REVIEW_PATH === 'profile')
    await page.screenshot({ path: 'node_modules/.cache/review.jpg' })

  await page.route('**/api/v1/auth/me', (route) =>
    route.fulfill({
      json: { code: 200, data: { ...customer, phone: '09120000001' } },
    }),
  )
  await page.route('**/api/v1/payments', (route) =>
    route.fulfill({
      json: {
        code: 200,
        data: [{ id: 2, name: 'درگاه آزمایشی', platform: 'fixture' }],
      },
    }),
  )
  let submissions = 0
  await page.route('**/api/v1/orders', (route) => {
    if (route.request().method() === 'POST') submissions++
    return route.fulfill({ status: 503, json: { code: 503 } })
  })
  await page.route('**/orders/check-stock', (route) =>
    route.fulfill({ status: 503, json: { code: 503 } }),
  )
  await page.goto(`${localOrigin}/`)
  await trigger.click({ timeout: 5000 })
  await cart
    .getByRole('button', { name: /ادامه به پرداخت/ })
    .click({ timeout: 4000 })
  const submit = cart.getByRole('button', { name: 'ثبت نهایی سفارش و پرداخت' })
  await submit.click({ timeout: 5000 })
  await cart
    .getByText('بررسی موجودی انجام نشد.', { exact: false })
    .waitFor({ timeout: 5000 })
  assert.equal(submissions, 0)
  assert.ok(await submit.isEnabled())
  await page.waitForTimeout(400)
  if (process.env.REVIEW_PATH === 'stock')
    await page.screenshot({ path: 'node_modules/.cache/review.jpg' })

  await page.unroute('**/orders/check-stock')
  await page.route('**/orders/check-stock', (route) =>
    route.fulfill({
      json: { code: 200, data: { all_in_stock: true, out_of_stock_items: [] } },
    }),
  )
  await page.unroute('**/api/v1/orders')
  const receipt = {
    order_id: 'fixture',
    order_number: 'TEST123',
    total_amount_toman: 95000,
    payment_method: 'fixture',
    status: 'completed',
  }
  let callbacks = 0
  await page.route('**/api/v1/orders', (route) => {
    if (route.request().method() === 'POST') submissions++
    return route.fulfill({
      json: {
        code: 200,
        data: {
          order_number: receipt.order_number,
          access_token: 'test-only',
          payment_url: '/payment/callback/payping?clientRefId=TEST123',
        },
      },
    })
  })
  await page.route('**/api/v1/orders/TEST123*', (route) =>
    route.fulfill({ json: { code: 200, data: receipt } }),
  )
  await page.route('**/payments/verify/payping*', (route) => {
    callbacks++
    return route.fulfill({ json: { code: 200, data: receipt } })
  })
  await submit.click({ timeout: 5000 })
  await page.waitForURL('**/track?**', { timeout: 8000 })
  assert.equal(submissions, 1)
  assert.equal(callbacks, 1)
  await page
    .getByText('از خریدتان ممنونیم', { exact: false })
    .first()
    .waitFor({ timeout: 5000 })
  await page
    .getByRole('region', { name: 'مراحل سفارش' })
    .waitFor({ timeout: 5000 })
  await page.screenshot({ path: 'node_modules/.cache/paid.jpg' })
  await page.setViewportSize({ width: 480, height: 780 })
  await checkTheme(page, 'receipt')
  const saved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('anahix_customer_orders')),
  )
  assert.equal(saved.length, 1)
  assert.equal(saved[0].order_no, 'TEST123')
  assert.equal(saved[0].token, 'test-only')
  await page.route('**/api/v1/orders/SECOND', (route) =>
    route.fulfill({
      json: {
        code: 200,
        data: { ...receipt, order_number: 'SECOND', status: 'expired' },
      },
    }),
  )
  await page.goto(`${localOrigin}/track?order_no=SECOND&payment_status=success`)
  await page
    .getByText('ناموفق یا منقضی', { exact: true })
    .first()
    .waitFor({ timeout: 5000 })
  assert.equal(
    await page.getByText('از خریدتان ممنونیم', { exact: false }).count(),
    0,
  )
  await page.unroute('**/api/v1/auth/me')
  await page.route('**/api/v1/auth/me', (route) =>
    route.fulfill({ json: { code: 200, data: customer } }),
  )
  await page.goto(`${localOrigin}/products/demo`)
  await page
    .getByRole('button', { name: 'افزودن به سبد خرید', exact: true })
    .first()
    .click({ timeout: 5000 })
  await page.route('**/api/v1/auth/me', (route) =>
    route.fulfill({
      json: { code: 200, data: { ...customer, phone: '09120000001' } },
    }),
  )
  await page.goto(`${localOrigin}/profile`)
  await trigger.click({ timeout: 5000 })
  await cart
    .getByRole('button', { name: /ادامه به پرداخت/ })
    .click({ timeout: 5000 })
  await submit.click({ timeout: 5000 })
  await page.waitForURL('**/track?**', { timeout: 8500 })
  assert.equal(submissions, 2)
  assert.equal(callbacks, 2)
  customer.is_admin = true
  await page.evaluate(
    (user) =>
      localStorage.setItem('anahix_customer_user', JSON.stringify(user)),
    customer,
  )
  await page.route('**/admin/bi/overview*', (route) =>
    route.fulfill({
      status: 503,
      json: { code: 503, msg: 'خطای آزمایشی گزارش' },
    }),
  )
  await page.goto(`${localOrigin}/admin/dashboard`)
  await page
    .getByText('خطای آزمایشی گزارش', { exact: false })
    .first()
    .waitFor({ timeout: 6000 })
  await page.waitForTimeout(300)
  if (process.env.REVIEW_PATH === 'admin')
    await page.screenshot({ path: 'node_modules/.cache/review.jpg' })
  await checkVirtualServicePicker(page, localOrigin)
  let inbox = {
    enabled: true,
    automatic: true,
    system: true,
    security: true,
    loyalty: true,
    order: true,
  }
  const policyUrl = '**/api/v1/admin/customer-notifications/policy'
  await page.route(policyUrl, (route) => {
    if (route.request().method() === 'PUT')
      inbox = route.request().postDataJSON()
    return route.fulfill({ json: { code: 200, data: inbox } })
  })
  await page.goto(`${localOrigin}/admin/dashboard?tab=announcements`)
  await page
    .getByText('پیام‌های سیستمی و حساب کاربران', { exact: true })
    .click({ timeout: 7000 })
  const flip = async (name) => {
    const done = page.waitForResponse(
      (r) =>
        r.url().endsWith('/customer-notifications/policy') &&
        r.request().method() === 'PUT',
      { timeout: 6000 },
    )
    await page
      .getByRole('switch', { name, exact: true })
      .click({ timeout: 5000 })
    await done
  }
  await flip('امنیت حساب')
  assert.equal(inbox.security, false)
  assert.equal(inbox.order, true)
  await flip('ارسال پیام به صندوق کاربران')
  assert.equal(inbox.enabled, false)
  assert.deepEqual(failures, [])
} finally {
  await browser.close()
}
