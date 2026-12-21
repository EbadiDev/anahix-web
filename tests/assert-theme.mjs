import assert from 'node:assert/strict'
export async function checkTheme(page, placement) {
  const selector = 'button[aria-label="تغییر تم"]'
  const btn = page.locator(`${selector}:visible`).last()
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
    assert.equal(new Set(states).size, 1)
    if (placement) assert.equal((await read()) === before, i === 1, placement)
  }
}
