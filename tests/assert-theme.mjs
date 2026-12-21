import assert from 'node:assert/strict'
export async function checkTheme(page, placement) {
  const selector = 'button[aria-label="تغییر تم"]'
  const btn = page.locator(selector)
  await btn.first().waitFor()
  assert.equal(await btn.count(), 1)
  const target = placement
    ? page.locator(`.tribute[data-placement="${placement}"]`).first()
    : btn
  await target.waitFor()
  const read = () =>
    target.evaluate((el) => getComputedStyle(el).backgroundColor)
  await page.waitForTimeout(420)
  const before = await read()
  for (let i = 0; i < 2; i++) {
    await btn.click()
    await page.waitForTimeout(450)
    const states = await page
      .locator(selector)
      .evaluateAll((els) => els.map((el) => el.getAttribute('aria-pressed')))
    assert.deepEqual(states, [
      String(
        await page.evaluate(
          () => !document.documentElement.classList.contains('dark'),
        ),
      ),
    ])
    assert.equal(
      await page.evaluate(() => localStorage.getItem('anahix-theme')),
      states[0] === 'true' ? 'light' : 'dark',
    )
    if (placement) assert.equal((await read()) === before, i === 1, placement)
  }
}

export async function checkHeader(page, account) {
  const original = page.viewportSize()
  for (const width of [320, 390, 424, 425, 480, 768, 1280]) {
    await page.setViewportSize({ width, height: 760 })
    const toggle = page.getByRole('button', { name: 'تغییر تم', exact: true })
    await toggle.waitFor()
    assert.equal(await toggle.count(), 1)
    assert.ok(
      await toggle.evaluate(
        (el) =>
          el.closest('header') !== null && el.getBoundingClientRect().left >= 0,
      ),
    )
    if (account) {
      const btn = page.getByRole('button', {
        name: 'منوی حساب کاربری',
        exact: true,
      })
      await btn.click()
      const menu = page.locator('[data-account-menu]')
      await menu.waitFor()
      await page.waitForTimeout(250)
      assert.ok(
        await menu.evaluate(
          (el) =>
            el.getBoundingClientRect().left >= 0 &&
            el.getBoundingClientRect().right <= innerWidth,
        ),
        `menu at ${width}`,
      )
      assert.equal(await toggle.count(), 1)
      await btn.click()
    }
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      `overflow at ${width}`,
    )
  }
  await page.setViewportSize(original)
}
