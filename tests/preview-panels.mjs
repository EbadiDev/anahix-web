import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { chromium } from 'playwright-core'
import { customer, report } from './panel-data.mjs'

const check = process.argv.includes('--check')
const origin = 'https://anahix-preview.invalid'
const email = `${randomBytes(5).toString('hex')}@example.invalid`
const password = randomBytes(12).toString('base64url')
const token = randomBytes(18).toString('hex')
const browser = await chromium.launch({ channel: 'chrome', headless: check })
try {
  const context = await browser.newContext({
    viewport: null,
    serviceWorkers: 'block',
  })
  await context.route('**/*', async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    if (url.origin !== origin) return route.abort()
    if (request.isNavigationRequest())
      return route.fulfill({ path: 'dist/index.html' })
    if (
      /^\/assets\/[a-zA-Z0-9._-]+\.(js|css|woff2|svg|webp|png)$/.test(
        url.pathname,
      ) ||
      url.pathname === '/favicon.svg'
    )
      return route.fulfill({ path: `dist${url.pathname}` })
    if (!url.pathname.startsWith('/api/')) return route.abort()
    const respond = (data, code = 200, msg = 'ok') =>
      route.fulfill({ status: code, json: { code, data, msg } })
    if (url.pathname === '/api/v1/auth/password/login') {
      const credentials = request.postDataJSON()
      return credentials.identifier === email &&
        credentials.password === password
        ? respond({ token, customer: { ...customer, email } })
        : respond(null, 401, 'ایمیل یا رمز پیش‌نمایش درست نیست.')
    }
    if (request.method() !== 'GET')
      return respond(null, 403, 'این پیش‌نمایش فقط برای مشاهده است.')
    if (url.pathname.endsWith('/theme'))
      return respond({
        site_name_fa: 'آناهیکس آزمایشی',
        auth_password_enabled: true,
      })
    if (request.headers().authorization !== `Bearer ${token}`)
      return respond(null, 401)
    if (url.pathname.endsWith('/auth/me'))
      return respond({ ...customer, email })
    if (url.pathname.endsWith('/bi/overview')) return respond(report)
    if (url.pathname.endsWith('/admin/tickets'))
      return respond({
        items: [],
        stats: {
          total: 0,
          awaiting_admin: 0,
          awaiting_user: 0,
          in_progress: 0,
          resolved: 0,
          closed: 0,
        },
      })
    return respond([])
  })
  const page = await context.newPage()
  page.setDefaultTimeout(6000)
  await page.goto(`${origin}/admin/dashboard`)
  await page.getByRole('button', { name: 'ورود با حساب کاربری' }).click()
  await page.getByText('ورود مستقیم با کلمه عبور').click()
  const identifier = page.locator('form input[type=text]').first()
  await identifier.fill(email)
  if (check) {
    await page.locator('form input[type=password]').fill(password)
    await page.getByRole('button', { name: 'تایید کلمه عبور و ورود' }).click()
    await page.getByRole('heading', { name: 'گزارش فروش' }).waitFor()
    assert.equal(new URL(page.url()).origin, origin)
    await page.goto(`${origin}/profile`)
    await page.getByRole('heading', { name: 'نمای کلی حساب' }).waitFor()
    console.log('Verified isolated sign-in and both dashboards')
  } else {
    console.log({ email, password })
    await page.waitForEvent('close', { timeout: 0 })
  }
} finally {
  await browser.close()
}
