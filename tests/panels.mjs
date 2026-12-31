import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { checkHeader, checkTheme } from './assert-theme.mjs'
import { auditLayout } from './layout-audit.mjs'
import { localOrigin } from './origin.mjs'
import { customer, report } from './panel-data.mjs'

const base = localOrigin
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 444, height: 454 } })
page.setDefaultTimeout(4500)
let themePost
const errors = []
page.on('pageerror', (err) => {
  errors.push(err.message)
  console.log(err.stack?.slice(0, 250))
})
let walletMode = 'active'
let publicPaymentRequests = 0
page.on('request', (request) => {
  if (new URL(request.url()).pathname === '/api/v1/payments')
    publicPaymentRequests++
})
await page.route('**/*', (route) => {
  const url = new URL(route.request().url())
  if (url.origin !== base) return route.abort()
  if (!url.pathname.startsWith('/api/')) return route.continue()
  if (url.pathname === '/api/v1/admin/payments')
    return route.fulfill({
      json: {
        code: 200,
        data: [
          {
            id: -1,
            platform: 'balance',
            name_fa: 'کیف پول',
            enable: true,
            display_mode: 'active',
          },
        ],
      },
    })
  if (
    url.pathname === '/api/v1/admin/payments/-1' &&
    route.request().method() === 'PUT'
  ) {
    const payload = route.request().postDataJSON()
    assert.equal(payload.enable, false)
    walletMode = payload.display_mode
    return route.fulfill({ json: { code: 200, data: {} } })
  }
  if (url.pathname === '/api/v1/payments')
    return route.fulfill({
      json: {
        code: 200,
        data: [
          {
            id: -1,
            platform: 'balance',
            enable: walletMode === 'active',
            display_mode: walletMode,
          },
        ],
      },
    })
  if (url.pathname === '/api/v1/notifications')
    return route.fulfill({
      json: {
        code: 200,
        data: {
          items: [
            {
              id: 'note',
              title: 'پیگیری درخواست',
              type: 'ticket',
              message: 'پاسخ پشتیبانی آماده است',
              is_read: false,
              created_at: '2026-01-02T00:00:00Z',
            },
          ],
          unread_count: 1,
        },
      },
    })
  if (url.pathname.endsWith('/notifications/read-all'))
    return route.fulfill({ status: 500, json: { code: 500 } })
  if (
    url.pathname === '/api/v1/admin/settings/theme' &&
    route.request().method() === 'POST'
  ) {
    themePost = route.request().postDataJSON()
    return route.fulfill({ json: { code: 200, data: {} } })
  }
  if (url.pathname === '/api/v1/admin/announcements')
    return route.fulfill({
      json: {
        code: 200,
        data: Array.from({ length: 13 }, (_, i) => ({
          id: `row-${i}`,
          title: i === 12 ? 'ویژه' : 'آزمایش',
          content: 'نمونه',
          created_at: '2026-01-01T00:00:00Z',
          is_active: true,
          display_type: 'banner',
          severity: 'info',
        })),
      },
    })
  if (url.pathname === '/api/v1/admin/coupons')
    return route.fulfill({
      json: {
        code: 200,
        data: [
          {
            id: 'one',
            code: 'SALE123',
            is_active: true,
            current_usage: 0,
            max_usage: 10,
          },
          {
            id: 'two',
            code: 'OLD123',
            is_active: true,
            expires_at: '2020-01-01T00:00:00Z',
          },
        ],
      },
    })
  if (url.pathname.startsWith('/api/v1/tickets')) {
    const items = ['first', 'second', 'closed', 'four', 'five', 'six'].map(
      (id) => ({
        id,
        ticket_number: id,
        subject: `سؤال ${id}`,
        status: id === 'closed' ? 'closed' : 'awaiting_admin',
        department: 'general',
        priority: 'medium',
        created_at: '2026-01-01T12:00:00Z',
        messages_count: 0,
      }),
    )
    return route.fulfill({
      json: {
        code: 200,
        data:
          url.pathname === '/api/v1/tickets'
            ? items
            : {
                ticket: items.find((t) => url.pathname.endsWith(t.id)),
                messages: [],
              },
      },
    })
  }
  if (url.pathname === '/api/v1/products')
    return route.fulfill({
      json: {
        code: 200,
        data: [
          {
            slug: 'sample',
            id: 'demo',
            title: 'نمونه',
            price_toman: 40000,
            in_stock: true,
            stock_mode: 'always_in_stock',
            stock_count: 12,
            available_stock: 12,
          },
        ],
      },
    })
  if (url.pathname.endsWith('/wallet/ledger'))
    return route.fulfill({
      json: {
        code: 200,
        data: Array.from({ length: 7 }, (_, i) => ({
          id: String(i),
          transaction_number: `A${i}`,
          type: 'PURCHASE_PRODUCT',
          status: 'SUCCESS',
          amount_toman: -32000,
          created_at: '2026-12-21T12:00:00Z',
        })),
      },
    })
  const data = url.pathname.endsWith('/auth/my-reviews')
    ? [
        {
          id: 1,
          product_title: 'نمونه',
          product_slug: 'sample',
          rating: 4,
          status: 'approved',
          comment: 'نمونه',
          created_at: '2026-01-01',
        },
      ]
    : url.pathname.endsWith('/admin/reviews')
      ? {
          items: [],
          stats: {
            average_rating: 5,
            total_reviews: 0,
            approved_reviews: 0,
            pending_reviews: 0,
            rejected_reviews: 0,
          },
        }
      : url.pathname.endsWith('/auth/me')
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
  await checkTheme(page, 'footer')
  await checkHeader(page, false)
  const nav = page.getByRole('button', { name: 'باز کردن منو', exact: true })
  await nav.click()
  const drawer = page.getByRole('dialog', { name: 'منوی فروشگاه' })
  await drawer.waitFor()
  await page.keyboard.press('Tab')
  assert.ok(await drawer.evaluate((el) => el.contains(document.activeElement)))
  await page.keyboard.press('Escape')
  await drawer.waitFor({ state: 'hidden' })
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
    localStorage.setItem(
      'anahix_customer_orders',
      JSON.stringify([
        {
          id: 'abc',
          order_no: 'ORD-1',
          product_title: 'محصول نمونه',
          delivery_mode: 'INSTANT_ACCOUNT',
          delivered_credentials: {
            email: 'demo@example.org',
            password: 'sample-only',
          },
          status: 'COMPLETED',
          created_at: '2026-12-21T12:00:00Z',
          amount_toman: 32000,
        },
      ]),
    )

    localStorage.setItem('anahix_customer_token', 'fixture-only')
    localStorage.setItem('anahix_customer_user', JSON.stringify(user))
  }, customer)
  for (const [name, path] of [
    ['profile', '/profile'],
    ['admin', '/admin/dashboard'],
  ]) {
    publicPaymentRequests = 0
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
      await page.evaluate(() => window.dispatchEvent(new Event('focus')))
      await page.waitForLoadState('networkidle')
      assert.equal(
        publicPaymentRequests,
        0,
        'Admin header fetched public gateways',
      )
      await checkHeader(page, true)
      await checkTheme(page)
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
      await page.keyboard.press('Control+k')
      assert.ok(
        await page
          .locator('aside input')
          .first()
          .evaluate((el) => el === document.activeElement),
      )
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
        await auditLayout(page, title, errors)
        await page.setViewportSize({ width: 320, height: 760 })
        await page.waitForTimeout(200)
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        )
        if (overflow > 1) errors.push({ title, overflow })
        await page.setViewportSize({ width: 1280, height: 800 })
        if (page.url().includes('tab=settings')) {
          await page.setViewportSize({ width: 320, height: 740 })
          const selector = page
            .getByLabel('بخش تنظیمات', { exact: false })
            .filter({ visible: true })
            .first()
          if (process.env.LAYOUT_AUDIT) {
            const sections = await selector
              .locator('option')
              .evaluateAll((nodes) =>
                nodes.filter((n) => !n.disabled).map((n) => n.value),
              )
            for (const section of sections) {
              await selector.selectOption(section)
              await auditLayout(page, `settings-${section}`, errors)
            }
          }
          await selector.selectOption('gateways')
          await page
            .getByText('در فروشگاه قابل پرداخت است', { exact: false })
            .first()
            .waitFor()
          await page
            .getByLabel('وضعیت درگاه کیف پول')
            .selectOption('disabled_visible')
          await page.getByRole('button', { name: 'ذخیره درگاه' }).click()
          await page
            .getByText('در سبد نمایش داده می‌شود و قابل انتخاب نیست', {
              exact: false,
            })
            .first()
            .waitFor()
          await selector.selectOption('auth')
          await selector.selectOption('branding-seo')
          await page.setViewportSize({ width: 1280, height: 800 })
        }
        if (page.url().includes('tab=calendar')) {
          const label = page.getByText(/^رویدادهای روز /).first()
          const day = await label.innerText()
          await page.getByTitle('ماه بعد').first().click()
          assert.notEqual(await label.innerText(), day)
          await page
            .getByRole('button', { name: 'امروز', exact: true })
            .first()
            .click()
          assert.equal(await label.innerText(), day)
          await page
            .getByRole('button', { name: /تنظیمات نوار اعلان جشنواره/ })
            .click()
          await page
            .getByRole('button', { name: 'شب یلدا', exact: true })
            .click()
          const notice = page.getByLabel('پیام نوار بالای سایت')
          await notice.fill('پیام نمونه')
          await page.getByRole('button', { name: 'SALE123' }).click()
          assert.equal(await notice.inputValue(), 'پیام نمونه SALE123')
          assert.equal(
            await page.getByRole('button', { name: 'OLD123' }).count(),
            0,
          )
          await shot('festival')
          await page.setViewportSize({ width: 320, height: 760 })
          await page.getByRole('button', { name: 'پیش‌نمایش موبایل' }).click()
          await shot('festivalSmall')
          assert.ok(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= 321,
            ),
          )
          await page.getByRole('button', { name: 'ذخیره و انتشار' }).click()
          assert.equal(themePost, undefined)
          await page
            .getByRole('button', { name: 'انتشار تغییرات', exact: true })
            .click()
          await page
            .getByText('تنظیمات فعلی فروشگاه', { exact: true })
            .waitFor()
          assert.equal(themePost.header_announcement, 'پیام نمونه SALE123')
          assert.equal(themePost.event_active, true)
          assert.equal(themePost.event_effect, 'stars')
          assert.ok(
            !Object.keys(themePost).some(
              (k) => k.startsWith('auth_') || k.includes('color'),
            ),
          )
          await page.setViewportSize({ width: 1280, height: 800 })
        }
        if (page.url().includes('tab=coupons')) {
          await page
            .getByRole('button', { name: 'ایجاد کد تخفیف جدید' })
            .first()
            .click()
          await page.getByText('محاسبه نمونه تخفیف').click()
          await page.getByText(/تومان · قابل پرداخت/).waitFor()
          await auditLayout(page, 'coupon-editor', errors)
          await page.reload()
        }
        if (page.url().includes('tab=loyalty-tiers')) {
          await page
            .getByRole('button', { name: 'تعریف سطح وفاداری جدید' })
            .first()
            .click()
          await page.getByText(/پیش‌نمایش سطح/).waitFor()
          await auditLayout(page, 'loyalty-editor', errors)
          await page.reload()
        }
        if (page.url().includes('tab=all-orders')) {
          await page.getByText('نمای جدول و فیلترهای ذخیره‌شده').click()
          await page.getByLabel('نمای فشرده').check()
          await page.getByLabel('اطلاعات مالی', { exact: true }).uncheck()
          assert.equal(
            await page.locator('.orders-grid th:nth-child(4)').isVisible(),
            false,
          )
          await page.getByText('بازنشانی تنظیمات').click()
          if (process.env.LAYOUT_AUDIT) {
            await page
              .getByRole('button', { name: /لاگ تراکنش‌های مالی/ })
              .click()
            await auditLayout(page, 'transactions', errors)
          }
        }
        if (page.url().includes('tab=announcements')) {
          const table = page.locator('main table:visible').first()
          const pager = page.getByRole('navigation', { name: 'صفحه‌بندی نتایج' })
          await pager.getByText('بعدی', { exact: true }).click()
          await table.getByText('ویژه', { exact: true }).waitFor()
          assert.equal(await table.locator('tbody tr').count(), 1)
          const input = page.getByPlaceholder('جستجو در عنوان یا متن اعلان...')
          await input.fill('آزمایش')
          await pager.waitFor({ state: 'hidden' })
          assert.equal(await table.locator('tbody tr').count(), 12)
        }
        if (page.url().includes('tab=banners')) {
          await page
            .getByRole('button', { name: 'ایجاد بنر جدید' })
            .first()
            .click()
          const bannerEditor = page
            .locator('.admin-overlay')
            .filter({ hasText: 'موقعیت نمایش بنر' })
          await bannerEditor
            .getByRole('button', { name: /اسلایدر اصلی هیرو/ })
            .first()
            .click()
          await bannerEditor
            .getByRole('button', { name: /بالای اشتراک‌ها/ })
            .last()
            .click()
          await bannerEditor.getByText('لینک کل بنر و دکمه (اختیاری)').waitFor()
          await auditLayout(page, 'banner-editor', errors)
          await bannerEditor
            .getByRole('button', { name: /بالای اشتراک‌ها/ })
            .last()
            .click()
          await bannerEditor
            .getByRole('button', { name: /پس از اشتراک‌ها/ })
            .last()
            .click()
          await bannerEditor
            .getByText('پیش‌نمایش موبایل', { exact: true })
            .click()
          await bannerEditor
            .getByText('پیش‌نمایش دسکتاپ', { exact: true })
            .waitFor()
          await page.reload()
        }
        if (page.url().includes('tab=products')) {
          await page
            .getByText('ایجاد محصول دستی', { exact: true })
            .first()
            .click()
          const editor = page.getByRole('dialog', { name: /ایجاد محصول جدید/ })
          await editor.waitFor()
          await auditLayout(page, 'product-editor', errors)
          const titleInput = editor.getByLabel('نام فارسی محصول', {
            exact: true,
          })
          await titleInput.fill('آزمون پیش‌نویس')
          await editor.getByText('پیش‌نویس محلی محصول').click()
          await editor.getByText('ذخیره پیش‌نویس', { exact: true }).click()
          await titleInput.fill('عنوان دوم')
          await editor.getByText('بازیابی پیش‌نویس', { exact: true }).click()
          assert.equal(await titleInput.inputValue(), 'آزمون پیش‌نویس')
          await editor.getByText('انصراف', { exact: true }).click()
          await page.getByText('ادامه ویرایش', { exact: true }).click()

          await page.setViewportSize({ width: 390, height: 780 })
          await editor.getByText('پیش‌نمایش کارت محصول', { exact: true }).click()
          await editor.locator('[inert]').waitFor()
          for (const toast of await page
            .getByRole('button', { name: 'بستن اعلان' })
            .all()) {
            if (await toast.isVisible())
              assert.ok(
                await toast.evaluate(
                  (el) => el.getBoundingClientRect().left >= 0,
                ),
              )
          }
          await shot('editor')
          await editor.getByText('۲. شیوه تحویل و اتصال به ربات').click()
          const linkButton = editor.getByRole('button', {
            name: 'لینک تبدیل حساب',
            exact: true,
          })
          await linkButton.click()
          assert.equal(await linkButton.getAttribute('aria-pressed'), 'true')
          await editor
            .locator('[inert]')
            .getByText('لینک تبدیل حساب', { exact: true })
            .first()
            .waitFor()
          assert.ok(
            await editor.evaluate(
              (el) =>
                el.getBoundingClientRect().left >= 0 &&
                el.getBoundingClientRect().right <= innerWidth,
            ),
          )
          await page.setViewportSize({ width: 1280, height: 800 })
          await page.reload()
        }
        console.log(title, page.url().split('?').pop())
      }
    }
    if (name === 'profile') {
      await page.getByLabel('انتخاب بخش حساب').waitFor({ state: 'attached' })
      assert.equal(await page.locator('.tribute').count(), 0)
      await page.setViewportSize({ width: 480, height: 780 })
      await checkTheme(page)
      await page.setViewportSize({ width: 390, height: 800 })
      assert.ok(publicPaymentRequests > 0, 'Profile did not request gateways')
      const tabs = page.getByLabel('انتخاب بخش حساب')
      for (const mode of ['disabled_visible', 'hidden', 'active']) {
        walletMode = mode
        await page.evaluate(() =>
          window.dispatchEvent(new Event('payments-changed')),
        )
        await tabs
          .locator('option[value="wallet"]')
          .waitFor({ state: mode === 'active' ? 'attached' : 'detached' })
        if (mode !== 'active')
          assert.equal(
            await page.getByText('افزایش موجودی', { exact: true }).count(),
            0,
          )
      }
      const options = await tabs
        .locator('option')
        .evaluateAll((items) => items.map((item) => item.value))
      assert.ok(options.length >= 12)
      for (const id of options) {
        await tabs.selectOption(id)
        await page.waitForTimeout(270)
        await auditLayout(page, id, errors)
        if (['products', 'settings'].includes(id)) await shot(id)
        if (id === 'overview') {
          await page.getByRole('button', { name: 'پنهان کردن موجودی' }).click()
          await page.getByRole('button', { name: 'نمایش موجودی' }).click()
        }
        if (id === 'orders') {
          await page
            .getByLabel('وضعیت سفارش', { exact: true })
            .selectOption('COMPLETED')
          await page.getByText('جزئیات کامل', { exact: true }).first().click()
          const btn = page.getByText('نمایش مقدار').last()
          await btn.waitFor()
          assert.equal(await page.getByText('sample-only').count(), 0)
          await btn.click()
          await page.getByText('sample-only').waitFor()
          assert.ok(
            !(await page.locator('.order-receipt').innerText()).includes(
              'sample-only',
            ),
          )
          await page.getByText('پنهان کردن', { exact: true }).last().click()
          await page
            .getByText('جزئیات سفارش #ORD-1')
            .locator('xpath=../../..')
            .getByRole('button')
            .first()
            .click()
        }
        if (id === 'products') {
          await page
            .getByText(/ثبت تاریخ پایان اشتراک/)
            .first()
            .click()
          const date = await page.evaluate(() =>
            new Intl.DateTimeFormat('sv-SE', {
              timeZone: 'Asia/Tehran',
              year: 'numeric',
              month: '2-digit',
              day: '2-digit',
            }).format(new Date()),
          )
          await page.locator('input[type=date]').first().fill(date)
          await page.getByText(/پایان اشتراک امروز/).waitFor()
          await page.getByText('جزئیات تحویل', { exact: true }).first().click()
          await page.getByRole('dialog', { name: 'جزئیات تحویل' }).waitFor()
          await page.keyboard.press('Escape')
          await tabs.selectOption('overview')
          await page.getByText('پایان اشتراک در ۷ روز آینده').waitFor()
          await tabs.selectOption('products')
          await page.getByText(/پایان اشتراک امروز/).click()
          await page.getByText('حذف تاریخ', { exact: true }).click()
        }
        if (id === 'support' || id === 'wallet') {
          const table = page.locator('.account-records')
          const pager = page.getByRole('navigation', { name: 'صفحه‌بندی نتایج' })
          await pager.getByText('بعدی', { exact: true }).click()
          assert.equal(await table.locator('tbody tr').count(), 1)
          await pager.getByText('قبلی', { exact: true }).click()
          assert.equal(
            await table.locator('tbody tr').count(),
            id === 'wallet' ? 6 : 5,
          )
        }
        if (id === 'wallet')
          await page.getByText('خریدهای موفق ماهانه').waitFor()

        if (id === 'reviews')
          await page.getByRole('img', { name: 'امتیاز ۴ از ۵' }).waitFor()
        if (id === 'notifications') {
          const inbox = page.locator('.profile-workspace')
          await inbox.getByText('پیگیری درخواست', { exact: true }).click()
          await inbox
            .getByText('پاسخ پشتیبانی آماده است', { exact: true })
            .waitFor()
          await shot('inbox')
          await inbox.getByText('خواندن همه پیام‌ها').click()
          await page.getByText('ثبت وضعیت انجام نشد', { exact: true }).waitFor()
          await inbox.getByText('جدید', { exact: true }).waitFor()
        }
        if (id === 'support') {
          await shot('tickets')
          const dialog = page.getByRole('dialog', { name: 'گفت‌وگوی پشتیبانی' })
          const close = dialog.getByRole('button', { name: 'بستن پنجره' })
          const response = dialog.getByLabel('پاسخ به تیکت')
          for (const key of ['first', 'second', 'closed']) {
            await page
              .getByRole('button', { name: `مشاهده گفتگو درباره سؤال ${key}` })
              .click()
            await dialog.waitFor()
            await dialog.getByText('پیامی برای نمایش وجود ندارد.').waitFor()
            if (key === 'closed') assert.equal(await response.count(), 0)
            else assert.equal(await response.inputValue(), '')
            if (key === 'first') {
              await response.fill('draft')
              await close.click()
              await page.keyboard.press('Escape')
              assert.equal(await response.inputValue(), 'draft')
              await shot('thread')
            }
            await close.click()
            if (key === 'first')
              await page.getByRole('button', { name: 'حذف و بستن' }).click()
            await dialog.waitFor({ state: 'hidden' })
          }
        }
        if (id === 'settings') {
          const logout = page.getByRole('button', {
            name: 'خروج از حساب',
            exact: true,
          })
          assert.equal(await logout.count(), 1)
          await logout.click()
          await page
            .getByRole('button', { name: 'انصراف', exact: true })
            .click()
          await tabs.waitFor()
          await checkHeader(page, true)
          await checkTheme(page)
          await page.setViewportSize({ width: 1280, height: 800 })
          await shot('settingsWide')
          await page.setViewportSize({ width: 390, height: 800 })
        }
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
  await page.goto(`${base}/admin/dashboard?tab=reviews`)
  await page.getByText('بدون امتیاز', { exact: true }).waitFor()
  await auditLayout(page, 'reviews', errors)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
