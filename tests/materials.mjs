import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { localOrigin } from './origin.mjs'

const stage = process.env.BASELINE ? 'before' : 'after'
const dir = 'node_modules/.cache/materials'
mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
const stats = []
try {
  const page = await browser.newPage({ viewport: { width: 712, height: 894 } })
  page.setDefaultTimeout(15000)
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('LayerTree.enable')
  let layers = 0
  cdp.on('LayerTree.layerTreeDidChange', (e) => {
    layers = e.layers?.length ?? 0
  })
  const countries = [
    'ایتالیا',
    'بلژیک',
    'آلمان',
    'الجزایر',
    'سوئد',
    'هلند',
    'فرانسه',
    'ژاپن',
    'کانادا',
  ].map((name, i) => ({
    country: [
      'italy',
      'belgium',
      'germany',
      'algeria',
      'sweden',
      'netherlands',
      'france',
      'japan',
      'canada',
    ][i],
    country_name_fa: name,
    country_code: ['it', 'be', 'de', 'dz', 'se', 'nl', 'fr', 'jp', 'ca'][i],
    country_flag: '',
    total_stock: 5424775 - i,
    default_operator: 'virtual59',
    cheapest_price_toman: 1819500,
    operators: [
      { operator: 'virtual59', count: 50183, price_toman: 1819500, rate: 91 },
      {
        operator: 'virtual60',
        count: 5374592 - i,
        price_toman: 1980000,
        rate: 88,
      },
      { operator: 'sold', count: 0, price_toman: 15000 },
    ],
  }))
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url())
    if (url.origin !== localOrigin || route.request().method() !== 'GET')
      return route.abort()
    if (!url.pathname.startsWith('/api/')) return route.continue()
    const data = url.pathname.endsWith('/services')
      ? [
          {
            slug: 'telegram',
            name: 'Telegram',
            name_fa: 'تلگرام',
            category: 'activation',
            total_qty: 5424775,
            min_price_toman: 1819500,
          },
        ]
      : url.pathname.endsWith('/countries')
        ? countries
        : url.pathname.endsWith('/theme')
          ? { site_name_fa: 'فروشگاه نمونه' }
          : []
    return route.fulfill({ json: { code: 200, data } })
  })
  const wait = (ms) => page.waitForTimeout(ms)
  const image = (name) =>
    page.screenshot({ path: `${dir}/${stage}-${name}.png` })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  for (const mode of ['dark', 'light']) {
    await page.setViewportSize({ width: 712, height: 894 })
    await page.goto(localOrigin)
    await page.evaluate((m) => localStorage.setItem('anahix-theme', m), mode)
    await page.goto(`${localOrigin}/virtual-numbers`)
    await page.getByText('انتخاب کشور', { exact: true }).first().click()
    const select = page.getByLabel('انتخاب اپراتور').first()
    await select.waitFor()
    await page.evaluate(() => document.fonts.ready)
    await page.evaluate(() => scrollTo(0, 0))
    await wait(550)
    await image(mode)
    const result = await page.evaluate(async () => {
      const header = getComputedStyle(document.querySelector('header.sticky'))
      const filters = Array.from(document.querySelectorAll('*')).filter(
        (el) =>
          getComputedStyle(el).backdropFilter !== 'none' &&
          el.getClientRects().length,
      ).length
      const times = []
      let last = performance.now()
      for (let i = 0; i < 32; i++) {
        await new Promise(requestAnimationFrame)
        const now = performance.now()
        times.push(now - last)
        last = now
        scrollTo(0, i * 22)
      }
      scrollTo(0, 0)
      return {
        filters,
        blur: header.backdropFilter,
        base: header.backgroundColor,
        frameMedian: times.sort((a, b) => a - b)[16],
        frameP95: times[30],
        heap: performance.memory?.usedJSHeapSize,
      }
    })
    stats.push({ mode, layers, ...result })
    console.log(mode, layers, result)
    await wait(400)
    await page.getByText('خرید آنی', { exact: true }).first().click()
    const button = page
      .getByText('خرید مستقیم غیرفعال است', { exact: true })
      .first()
    await button.hover()
    await wait(400)
    await image(`${mode}-modal`)
    if (stage === 'before') continue
    assert.equal(result.filters, 1)
    const modal = page.getByRole('dialog')
    const ratio = await button.evaluate((span) => {
      const el = span.closest('button')
      const css = getComputedStyle(el)
      const lum = (str) =>
        str
          .match(/[0-9.]+/g)
          .slice(0, 3)
          .reduce((sum, n, i) => {
            const s = Number(n) / 255
            return (
              sum +
              [0.2126, 0.7152, 0.0722][i] *
                (s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4)
            )
          }, 0)
      if (
        !el.disabled ||
        css.opacity !== '1' ||
        !css.backgroundColor.startsWith('rgb(')
      )
        return 0
      const a = lum(getComputedStyle(span).color),
        b = lum(css.backgroundColor)
      return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
    })
    console.log('hover contrast', ratio)
    assert.ok(ratio >= 4.5)
    assert.ok(await modal.evaluate((el) => el.contains(document.activeElement)))
    await page.keyboard.press('Escape')
    await modal.waitFor({ state: 'hidden' })
    assert.ok(
      await page.evaluate(() =>
        document.activeElement.innerText.includes('خرید آنی'),
      ),
    )
    const card = page
      .locator('[data-glass=interactive]')
      .filter({ has: page.locator('select') })
      .first()
    await card.hover()
    await wait(300)
    const copper = (el) => {
      const probe = document.createElement('span')
      probe.style.color = 'var(--copper)'
      el.append(probe)
      const match =
        getComputedStyle(probe).color === getComputedStyle(el).borderTopColor
      probe.remove()
      return match
    }
    assert.ok(await card.evaluate(copper))
    await page.mouse.move(0, 0)
    await select.focus()
    await wait(300)
    assert.ok(await card.evaluate(copper))
    assert.match(await card.innerText(), /۵٬۴۲۴٬۷۷۵/)
    await select.selectOption('virtual60')
    assert.match(await card.locator('[aria-live]').innerText(), /۵٬۳۷۴٬۵۹۲/)
    await card.getByText('خرید آنی').click()
    assert.match((await modal.innerText()).replace(/[,٬]/g, ''), /۱۹۸۰۰۰۰/)
    await page.keyboard.press('Escape')
    await select.selectOption('sold')
    assert.ok(await card.getByRole('button', { name: 'ناموجود' }).isDisabled())
    await select.selectOption('virtual59')
    for (const width of [
      320, 360, 390, 430, 712, 768, 1024, 1280, 1440, 1920,
    ]) {
      await page.setViewportSize({ width, height: 800 })
      await wait(90)
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        String(width),
      )
      assert.ok(
        await card.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
        String(width),
      )
      if (width === 390 || width === 1440) {
        await page.mouse.move(1, 1)
        await page.evaluate(() => {
          document.activeElement.blur()
          scrollTo(0, 120)
        })
        await wait(300)
        await image(`${mode}-${width}`)
      }
      if (width === 320) {
        await card.getByText('خرید آنی').click()
        assert.ok(
          await modal.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
        )
        await page.keyboard.press('Escape')
      }
    }
    await page.evaluate(() => {
      document.body.style.zoom = '2'
    })
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    )
    await page.evaluate(() => {
      document.body.style.zoom = ''
    })
    const nav = page.locator('header.sticky')
    // Sample the rendered lens over a high-contrast split, away from edges.
    await nav.evaluate((el) => {
      const sheet = document.createElement('div')
      sheet.id = 'contrast-sheet'
      sheet.style.cssText =
        'position:fixed;inset:0;z-index:39;background:linear-gradient(90deg,black 50%,white 50%)'
      document.body.append(sheet)
      el.firstElementChild.style.visibility = 'hidden'
    })
    await wait(350)
    assert.equal(await nav.evaluate((el) => el.getBoundingClientRect().top), 0)
    const pixels = await nav.screenshot()
    const ratios = await nav.evaluate(async (el, png) => {
      const img = new Image()
      img.src = `data:image/png;base64,${png}`
      await img.decode()
      const canvas = document.createElement('canvas')
      canvas.width = img.width
      canvas.height = img.height
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0)
      const rgb = (x) =>
        ctx.getImageData(x, Math.floor(img.height / 2), 1, 1).data.slice(0, 3)
      const lum = (arr) =>
        Array.from(arr).reduce((acc, c, i) => {
          const n = c / 255
          return (
            acc +
            [0.2126, 0.7152, 0.0722][i] *
              (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4)
          )
        }, 0)
      ctx.fillStyle = getComputedStyle(el)
        .getPropertyValue('--muted-foreground')
        .trim()
      ctx.fillRect(0, 0, 2, img.height)
      const ink = lum(rgb(1))
      return [0.08, 0.33, 0.66, 0.92].map((f) => {
        const bg = lum(rgb(Math.floor(img.width * f)))
        return (Math.max(ink, bg) + 0.05) / (Math.min(ink, bg) + 0.05)
      })
    }, pixels.toString('base64'))
    console.log('header sample minimum', Math.min(...ratios))
    assert.ok(Math.min(...ratios) >= 4.5)
    await nav.evaluate((el) => {
      el.firstElementChild.style.visibility = ''
      document.getElementById('contrast-sheet').remove()
    })
    const checkSolid = async () => {
      await wait(250)
      assert.equal(
        await nav.evaluate((el) => getComputedStyle(el).backdropFilter),
        'none',
      )
    }
    await page.evaluate(() =>
      document.documentElement.setAttribute('data-solid', ''),
    )
    await checkSolid()
    await page.evaluate(() =>
      document.documentElement.removeAttribute('data-solid'),
    )
    for (const option of [
      { media: 'print' },
      { contrast: 'more' },
      { forcedColors: 'active' },
    ]) {
      await page.emulateMedia(option)
      await checkSolid()
      await page.emulateMedia({
        media: 'screen',
        contrast: 'no-preference',
        forcedColors: 'none',
      })
    }
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.equal(
      await nav.evaluate((el) => getComputedStyle(el).transitionDuration),
      '0s',
    )
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await cdp.send('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }],
    })
    await checkSolid()
    await cdp.send('Emulation.setEmulatedMedia', { features: [] })
  }
  assert.deepEqual(errors, [])
  writeFileSync(`${dir}/${stage}.json`, JSON.stringify(stats))
} finally {
  await browser.close()
}
