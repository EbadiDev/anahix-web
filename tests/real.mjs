import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { checkHeader, checkTheme } from './assert-theme.mjs'
import { localOrigin } from './origin.mjs'

const base = localOrigin
const email = process.env.PANEL_EMAIL,
  password = process.env.PANEL_PASS
if (!email || !password)
  throw Error(
    'Set PANEL_EMAIL and PANEL_PASS for the local development account',
  )
delete process.env.PANEL_EMAIL
delete process.env.PANEL_PASS
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ serviceWorkers: 'block' })
page.setDefaultTimeout(4500)
const failures = []
const missing = new Set()
let section = 'login'
let loginAllowed = true
const errorKinds = {}
const blocked = new Set()
const network = { requests: 0, responses: 0, failed: 0, consoleErrors: 0 }
page.on('request', (r) => {
  if (r.url().startsWith(`${base}/api/`)) network.requests++
})
page.on('response', (r) => {
  if (r.url().startsWith(`${base}/api/`)) network.responses++
})
page.on('requestfailed', (r) => {
  if (r.url().startsWith(`${base}/api/`)) network.failed++
})
page.on('console', (event) => {
  if (event.type() === 'error') {
    network.consoleErrors++
    const key =
      event.text().match(/ERR_[A-Z_]+|status of [0-9]+/)?.[0] || 'other'
    errorKinds[key] = (errorKinds[key] ?? 0) + 1
  }
})

page.on('pageerror', (e) =>
  failures.push([
    section,
    e.name,
    e.stack?.match(/src\/[\w/]+\.tsx?:\d+/)?.[0],
  ]),
)
page.on('response', (r) => {
  const path = new URL(r.url()).pathname
  if (
    r.status() === 404 &&
    /^\/api\/v1\/admin\/(providers\/(alerts|products|[^/]+\/topups)|reports\/profit|pricing-rules)$/.test(
      path,
    )
  ) {
    missing.add(
      path.replace(/providers\/[^/]+\/topups/, 'providers/:id/topups'),
    )
    return
  }
  if (r.status() >= 400 && r.url().includes('/api/'))
    failures.push([
      section,
      new URL(r.url()).pathname.split('/').slice(0, 5).join('/'),
      r.status(),
    ])
})
await page.route('**/*', (route) => {
  const req = route.request(),
    url = new URL(req.url())
  if (url.origin !== base) {
    blocked.add(url.protocol)
    return route.abort()
  }
  if (req.method() === 'GET') return route.continue()
  if (
    loginAllowed &&
    req.method() === 'POST' &&
    url.pathname === '/api/v1/auth/password/login'
  ) {
    loginAllowed = false
    return route.continue()
  }
  return route.abort()
})
async function open(path) {
  await page.goto(base + path, { waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(500)
  const btn = page.locator('[data-announcement] button').first()
  for (let n = 0; n < 12 && (await btn.isVisible()); n++) {
    await btn.click()
    await page.waitForTimeout(100)
  }
}
try {
  await open('/admin/dashboard')
  await page.getByRole('button', { name: 'ورود با حساب کاربری' }).click()
  await page.getByText('ورود مستقیم با کلمه عبور').click()
  await page.locator('form input[type=text]').first().fill(email)
  await page.locator('form input[type=password]').fill(password)
  await page.getByRole('button', { name: 'تایید کلمه عبور و ورود' }).click()
  await page.locator('.admin-workspace').waitFor()
  console.log('Local admin sign-in verified')
  const profiles =
    'overview personal favorites security orders reviews numbers products wallet loyalty referral support notifications settings'.split(
      ' ',
    )
  const admins =
    'bi-analytics calendar banners announcements coupons loyalty-tiers products all-orders users support content settings tickets reviews queue delivery virtual-numbers billing sms-gateway system audit-logs'.split(
      ' ',
    )
  async function inspect(name) {
    await page.waitForTimeout(300)
    if (process.env.REAL_LAYOUT)
      console.log('route', name, new URL(page.url()).searchParams.get('tab'))
    const toggle = page.getByRole('button', { name: 'تغییر تم', exact: true })
    if ((await toggle.count()) !== 1)
      failures.push([name, 'desktop theme count', await toggle.count()])
    if (name === 'profile/settings' || name === 'admin/dashboard/settings') {
      await checkHeader(page, true)
      await checkTheme(page)
    }
    if (process.env.REAL_LAYOUT) {
      for (const mode of ['light', 'dark']) {
        if (
          (await page.evaluate(() =>
            document.documentElement.classList.contains('dark'),
          )) !==
          (mode === 'dark')
        )
          await toggle.first().click()
        for (const width of [390, 1440]) {
          await page.setViewportSize({ width, height: 850 })
          await page.waitForTimeout(380)
          const result = await page.evaluate(() => ({
            dark: document.documentElement.classList.contains('dark'),
            overflow: document.documentElement.scrollWidth - innerWidth,
            rtl: getComputedStyle(document.documentElement).direction,
          }))
          if (
            result.dark !== (mode === 'dark') ||
            result.overflow > 1 ||
            result.rtl !== 'rtl'
          )
            failures.push([name, width, mode, result])
        }
      }
    }
    const result = await page.evaluate(() => {
      const root = document.querySelector('.admin-workspace,.profile-workspace')
      return { inputs: root?.querySelectorAll('input,textarea,select').length }
    })
    await page.setViewportSize({ width: 360, height: 740 })
    await page.waitForTimeout(170)
    if (name === 'profile/support' || name === 'admin/dashboard/support') {
      const filters = page.getByRole('group', { name: 'وضعیت تیکت‌ها' })
      await filters.waitFor()
      const buttons = filters.getByRole('button')
      if ((await buttons.count()) !== 6) failures.push([name, 'ticket states'])
      for (const index of [3, 4, 5, 0]) {
        const button = buttons.nth(index)
        await button.click()
        if ((await button.getAttribute('aria-pressed')) !== 'true')
          failures.push([name, 'filter', index])
      }
    }
    if ((await toggle.count()) !== 1)
      failures.push([name, 'mobile theme count', await toggle.count()])
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    )
    if (overflow > 1 || result.inputs === undefined)
      failures.push([name, 'overflow or missing', overflow])
    console.log(name, result.inputs, overflow)
    await page.setViewportSize({ width: 1280, height: 800 })
  }
  if (!process.argv.includes('--nested'))
    for (const [prefix, ids] of [
      ['profile', profiles],
      ['admin/dashboard', admins],
    ])
      for (const id of ids) {
        section = `${prefix}/${id}`
        await open(`/${prefix}?tab=${id}`)
        await inspect(section)
      }
  const nested = {
    'profile/personal': [['درخواست پشتیبانی ثبت کنید']],
    'profile/security': [['رمز فعلی']],
    'profile/wallet': [['راهنمای افزایش موجودی']],
    'profile/support': [['ارسال تیکت جدید']],
    calendar: [['تنظیمات نوار اعلان جشنواره'], ['ثبت برای این روز']],
    banners: [
      ['ایجاد بنر جدید'],
      ['ویرایش متون و دکمه‌های هیرو'],
      ['نوار تضمین خدمات خریدار'],
    ],
    announcements: [
      ['ایجاد اعلان سراسری'],
      ['پیام‌های اختصاصی حساب کاربران', 'ارسال پیام جدید به حساب کاربران'],
    ],
    coupons: [['ایجاد کد تخفیف جدید']],
    'loyalty-tiers': [
      ['تعریف سطح وفاداری جدید'],
      ['همکاری در فروش و بازاریابی'],
    ],
    products: [
      ['دسته‌بندی‌ها و زیرگروه‌ها', 'دسته‌بندی اصلی جدید'],
      [
        'دسته‌بندی‌ها و زیرگروه‌ها',
        'گروه‌های برند و تامین‌کنندگان',
        'ایجاد گروه برند جدید',
      ],
      ['انبار لایسنس و کلیدها', 'افزودن دسته‌ای کلیدها'],
      [
        'ایجاد محصول دستی',
        '۲. شیوه تحویل',
        '۳. پلن‌ها',
        '۴. نکات مهم',
        '۵. ویژگی‌های',
        '۶. جدول مقایسه',
        '۷. راهنمای فعال‌سازی',
        '۸. سوالات متداول',
        '۹. ضمانت‌ها',
        '۱۰. سئو',
      ],
    ],
    'all-orders': [['تغییر وضعیت'], ['لاگ تراکنش‌های مالی']],
    users: [
      [
        'مشاهده پرونده',
        'سفارشات اشتراک',
        'شماره‌های مجازی (',
        'زیرمجموعه‌ها و معرف',
        'کنترل دسترسی، یادداشت',
      ],
    ],
    content: [
      ['مقاله جدید'],
      ['پایگاه دانش و رفع ارورها', 'راهنمای جدید'],
      ['دسته‌بندی‌ها و سرفصل‌ها', 'دسته جدید'],
      ['قالب‌های آماده نگارش', 'قالب نگارش جدید'],
      ['دیدگاه‌های خوانندگان'],
    ],
    support: [
      ['مدیریت نظرات و بازخورد خریداران', 'میز تیکت‌ها و درخواست‌های پشتیبانی'],
    ],
    settings: [
      [
        'مدیریت منوها، ناوبری',
        'افزودن آیتم جدید',
        'زیرمنوها (',
        'افزودن زیرمنو',
        'افزودن لینک فوتر',
        'افزودن سرویس',
        'افزودن نماد',
      ],
      [
        'فاکتور رسمی و مشخصات حقوقی',
        'سامانه پیامک و اعتبارسنجی',
        'درگاه‌های پرداخت و سیستم',
        'لاگ فعالیت مدیران',
      ],
      ['مدیریت منوها، ناوبری', 'مرکز کلیدهای دسترسی', 'روش‌های ورود و ثبت‌نام'],
    ],
    billing: [['پیش‌نمایش فاکتور']],
    delivery: [['افزودن ربات جدید']],
  }
  let checks = 0
  for (const [key, groups] of Object.entries(nested)) {
    if (process.env.SECTIONS && !process.env.SECTIONS.split(',').includes(key))
      continue
    const path = key.startsWith('profile/')
      ? `/profile?tab=${key.split('/')[1]}`
      : `/admin/dashboard?tab=${key}`
    for (const group of groups) {
      section = key
      await open(path)
      if (
        key === 'profile/wallet' &&
        new URL(page.url()).searchParams.get('tab') === 'overview'
      ) {
        assert.equal(
          await page.getByRole('button', { name: group[0] }).count(),
          0,
        )
        console.log('wallet disabled, redirect verified')
        continue
      }
      for (const label of group) {
        section = `${key} ${label}`
        try {
          if (key === 'profile/personal') {
            await page.getByRole('link', { name: label }).click()
            await page.getByText('ارسال تیکت جدید').first().waitFor()
          } else if (key === 'profile/security') {
            await page.locator('#current-password').waitFor()
            assert.ok(
              await page
                .getByRole('button', { name: 'ثبت نهایی کلمه عبور جدید' })
                .isDisabled(),
            )
          } else
            await page
              .getByRole('button', { name: label })
              .first()
              .click({ timeout: 4500 })
          if (key === 'settings' && label === 'درگاه‌های پرداخت و سیستم') {
            const lookup = page.getByRole('button', {
              name: 'استعلام',
              exact: true,
            })
            await lookup.first().waitFor()
            assert.ok(await lookup.first().isDisabled())
            const code = page.getByLabel('کد استعلام').first()
            await code.fill('qa-example')
            assert.ok(await lookup.first().isEnabled())
            await page
              .getByLabel('نوع استعلام')
              .first()
              .selectOption('withdraw')
            assert.equal(await code.inputValue(), '')
            assert.ok(await lookup.first().isDisabled())
            console.log('report types verified without sending')
          }
          if (key === 'products' && label.includes('شیوه تحویل')) {
            const fields = page
              .locator('fieldset')
              .filter({ hasText: 'ویترین محصول' })
              .last()
            await fields.waitFor()
            assert.equal(await fields.locator('form').count(), 0)
            await fields.locator('search input').press('Enter')
            await fields.waitFor()
            assert.equal(
              await fields.getByRole('textbox', { name: /نام عمومی/ }).count(),
              0,
            )
            const candidate = fields
              .getByRole('button', { name: /افزودن/ })
              .first()
            if (await candidate.count()) {
              await candidate.click()
              await fields
                .getByRole('button', { name: /حذف مشابه/ })
                .first()
                .click()
            }
            await page
              .getByRole('button', {
                name: 'تحویل روی ایمیل شخصی',
                exact: true,
              })
              .click()
            assert.equal(
              await page.getByLabel('روش تحویل نمایشی').inputValue(),
              'تحویل روی ایمیل شخصی',
            )
          }
          await page.waitForTimeout(280)
          await page.setViewportSize({ width: 320, height: 660 })
          await page.waitForTimeout(180)
          const info = await page.evaluate(() => {
            const bounds = document.documentElement.scrollWidth - innerWidth
            const bad = [
              ...document.querySelectorAll(
                '.admin-overlay,.profile-workspace,[role=dialog]',
              ),
            ]
              .filter(
                (el) =>
                  el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 2,
              )
              .map((el) => el.scrollWidth - el.clientWidth)
            return {
              bounds,
              bad,
              offenders:
                bounds > 1
                  ? [...document.querySelectorAll('main *')]
                      .filter(
                        (e) =>
                          e instanceof HTMLElement &&
                          e.getBoundingClientRect().left < 0 &&
                          !e.closest('.overflow-x-auto'),
                      )
                      .slice(0, 3)
                      .map((e) => e.className)
                  : [],
            }
          })
          if (info.bounds > 1 || info.bad.length) failures.push([section, info])
          checks++
        } catch (err) {
          failures.push([
            section,
            err.name,
            err.message.includes('intercepts') ? 'covered' : 'unavailable',
            await page.evaluate(
              () =>
                document
                  .elementFromPoint(innerWidth / 2, innerHeight / 2)
                  ?.closest('.fixed')?.className,
            ),
          ])
          break
        } finally {
          await page.setViewportSize({ width: 1280, height: 800 })
        }
      }
    }
  }
  const cookies = await page.context().cookies(base)
  console.log(
    'Network',
    network,
    'cookie count',
    cookies.length,
    'httpOnly',
    cookies.filter((c) => c.httpOnly).length,
    'secure',
    cookies.filter((c) => c.secure).length,
  )
  console.log('Error kinds', errorKinds, 'blocked protocols', [...blocked])
  console.log('Nested checks', checks)
  console.log('Missing APIs', [...missing])
  console.log('Issues', JSON.stringify(failures))
  assert.equal(failures.length, 0)
} finally {
  await browser.close()
}
