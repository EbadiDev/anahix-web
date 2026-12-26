import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'

const root = 'node_modules/.cache/layout'
export async function auditLayout(page, name, errors) {
  if (!process.env.LAYOUT_AUDIT) return
  mkdirSync(root, { recursive: true })
  if (name.startsWith('live') && name !== 'live-announcement') {
    const dismiss = page
      .locator('[data-announcement]')
      .getByRole('button', { name: /متوجه شدم/ })
    for (let i = 0; i < 20 && (await dismiss.isVisible()); i++)
      await dismiss.click()
    await page.locator('[data-announcement]').waitFor({ state: 'hidden' })
  }
  const original = page.viewportSize()
  const dark = await page.evaluate(() =>
    document.documentElement.classList.contains('dark'),
  )
  const file = name.replaceAll(/[^\p{L}\p{N}]+/gu, '-')
  try {
    for (const mode of ['light', 'dark']) {
      await page.evaluate(
        (value) =>
          document.documentElement.classList.toggle('dark', value === 'dark'),
        mode,
      )
      for (const width of [320, 390, 735, 1024, 1440]) {
        await page.setViewportSize({ width, height: 850 })
        await page.waitForTimeout(width === 320 ? 350 : 100)
        const result = await page.evaluate(() => {
          const issues = []
          const root = document.documentElement
          const header = document.querySelector('header.sticky')
          if (root.scrollWidth > innerWidth + 1)
            issues.push(`page ${root.scrollWidth - innerWidth}`)
          const controls = [
            ...document.querySelectorAll(
              'button,a[href],select,input,textarea',
            ),
          ]
          for (const el of controls) {
            const r = el.getBoundingClientRect()
            if (
              !r.width ||
              !r.height ||
              el.closest('.sr-only,[aria-hidden=true]')
            )
              continue
            if (r.right > innerWidth + 2 || r.left < -2) {
              let parent = el.parentElement
              while (parent && getComputedStyle(parent).overflowX === 'visible')
                parent = parent.parentElement
              if (!parent)
                issues.push(
                  'outside ' +
                    (el.innerText || el.title || el.tagName).slice(0, 30),
                )
            }
            if (
              el.tagName === 'BUTTON' &&
              el.scrollWidth > el.clientWidth + 3 &&
              getComputedStyle(el).overflowX === 'visible' &&
              !el.querySelector('.absolute')
            )
              issues.push(`button ${el.innerText.slice(0, 35)}`)
          }
          return {
            dark: root.classList.contains('dark'),
            issues: [...new Set(issues)].slice(0, 6),
            header: header?.getBoundingClientRect().height,
          }
        })
        assert.equal(result.dark, mode === 'dark')
        if (result.issues.length) {
          console.log('layout', name, mode, width, result.issues)
          if (result.issues.some((i) => !i.startsWith('button')))
            errors.push([name, mode, width, result.issues])
        }
        if (width === 390 || width === 1440)
          await page.screenshot({
            path: `${root}/${file}-${mode}-${width}.jpg`,
            quality: 64,
          })
      }
    }
    console.log('checked', name)
  } finally {
    await page.evaluate(
      (value) => document.documentElement.classList.toggle('dark', value),
      dark,
    )
    await page.setViewportSize(original)
    await page.waitForTimeout(300)
  }
}
