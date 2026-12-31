import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { localOrigin } from './origin.mjs'
import { customer } from './panel-data.mjs'

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage()
page.setDefaultTimeout(8000)
const calls = []
let failBeta = false
let release
const hold = new Promise((resolve) => {
  release = resolve
})
let paused = false
const faults = []
page.on('pageerror', (err) => faults.push(err.message))
await page.route('**/*', async (route) => {
  const url = new URL(route.request().url())
  if (url.origin !== localOrigin) return route.abort()
  if (!url.pathname.startsWith('/api/')) return route.continue()
  const ok = (data) => route.fulfill({ json: { code: 200, data } })
  if (url.pathname.endsWith('/auth/me')) return ok(customer)
  if (url.pathname.endsWith('/providers/settings'))
    return ok([
      { key: 'alpha', name_fa: 'Alpha', has_api_key: true, catalog_count: 2 },
      { key: 'beta', name_fa: 'Beta', has_api_key: true, catalog_count: 1 },
      { key: 'off', name_fa: 'Off', has_api_key: false },
    ])
  if (url.pathname.endsWith('/providers/catalog')) {
    const provider = url.searchParams.get('provider')
    calls.push(provider)
    if (paused) await hold
    if (failBeta && provider === 'beta')
      return route.fulfill({ status: 503, json: { code: 503, msg: 'offline' } })
    return ok(
      Array.from({ length: provider === 'alpha' ? 2 : 1 }, (_, id) => ({
        id: String(id + 1),
        name: `${provider}-${id}`,
        provider_key: provider,
        price_usd: 5,
        stock: 1,
        price_toman: 10000,
      })),
    )
  }
  return ok([])
})
try {
  await page.addInitScript((user) => {
    localStorage.setItem('anahix_customer_token', 'fixture-only')
    localStorage.setItem('anahix_customer_user', JSON.stringify(user))
  }, customer)
  await page.goto(`${localOrigin}/admin/dashboard?tab=products`)
  const open = () =>
    page.getByText('کاتالوگ تأمین‌کنندگان', { exact: true }).click()
  const alpha = page.getByRole('button', { name: /Alpha/ })
  const beta = page.getByRole('button', { name: /Beta/ })
  await open()
  await page.getByText('beta-0', { exact: true }).first().waitFor()
  await page.getByText('alpha-0', { exact: true }).first().waitFor()
  assert.equal(calls.includes('off'), false)
  const n = calls.length
  await alpha.click()
  await page
    .getByText('beta-0', { exact: true })
    .first()
    .waitFor({ state: 'hidden' })
  assert.match(await beta.innerText(), /۱ محصول/)
  await beta.click()
  assert.match(await alpha.innerText(), /۲ محصول/)
  assert.equal(calls.length, n)
  await page
    .getByText(/^محصولات فروشگاه \(/)
    .first()
    .click()
  paused = true
  failBeta = true
  await open()
  await page.getByText('شامل آخرین آمار ذخیره‌شده').waitFor()
  assert.match(await alpha.innerText(), /۲ محصول ذخیره/)
  release()
  await page.getByText(/Beta.*offline/).waitFor()
  assert.match(await beta.innerText(), /۱ محصول ذخیره/)
  await page.getByText('alpha-0', { exact: true }).first().waitFor()
  assert.deepEqual(faults, [])
} finally {
  release()
  await browser.close()
}
