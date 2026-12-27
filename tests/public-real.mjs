import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { localOrigin as base } from './origin.mjs'

const routes = [
  '/',
  '/offers',
  '/best-sellers',
  '/track',
  '/payment/callback/payping',
  '/virtual-numbers',
  '/blog',
  '/help',
  '/setup',
  '/admin/login',
  '/admin',
  '/missing-page',
  '/profile?tab=reviews',
]
for (const [api, path] of [
  ['products', 'products'],
  ['store/categories', 'category'],
  ['articles', 'blog'],
  ['help/guides', 'help'],
]) {
  const { data } = await (await fetch(`${base}/api/v1/${api}`)).json()
  const items = data.items ?? data
  assert.equal(items.length, data.total ?? items.length)
  console.log(path, items.length)
  for (const item of items)
    routes.push(`/${path}/${encodeURIComponent(item.slug)}`)
}
const b = await chromium.launch({ channel: 'chrome' })
const issues = [],
  counts = {}
try {
  await Promise.all(
    ['dark', 'light'].map(async (mode) => {
      const page = await b.newPage({ serviceWorkers: 'block' })
      await page.addInitScript(
        (m) => localStorage.setItem('anahix-theme', m),
        mode,
      )
      let route, width
      await page.route('**/*', (r) =>
        new URL(r.request().url()).origin === base &&
        r.request().method() === 'GET'
          ? r.continue()
          : r.abort(),
      )
      page.on('pageerror', (e) => issues.push([route, mode, width, e.name]))
      page.on('response', (r) => {
        if (r.status() >= 400) {
          const key =
            new URL(r.url()).pathname.split('/').slice(0, 4).join('/') +
            ' ' +
            r.status()
          counts[key] = (counts[key] ?? 0) + 1
        }
      })
      for (route of routes) {
        await page.setViewportSize({ width: 360, height: 800 })
        await page.goto(base + route, { waitUntil: 'domcontentloaded' })
        await page.waitForFunction(
          () => document.body.innerText.trim().length > 5,
          null,
          { timeout: 15000 },
        )
        await page.waitForTimeout(650)
        for (width of [360, 1440]) {
          await page.setViewportSize({ width, height: 850 })
          await page.waitForTimeout(350)
          const state = await page.evaluate(() => ({
            overflow: document.documentElement.scrollWidth - innerWidth,
            dark: document.documentElement.classList.contains('dark'),
            length: document.body.innerText.trim().length,
            rtl: document.dir === 'rtl',
          }))
          if (
            state.overflow > 1 ||
            state.dark !== (mode === 'dark') ||
            !state.rtl ||
            state.length < 5
          )
            issues.push([route, mode, width, state])
        }
      }
      console.log(mode, routes.length, (await page.context().cookies()).length)
    }),
  )
  console.log('HTTP', counts, 'issues', JSON.stringify(issues))
  assert.equal(issues.length, 0)
  assert.deepEqual(counts, {})
} finally {
  await b.close()
}
