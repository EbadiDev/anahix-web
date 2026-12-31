import assert from 'node:assert/strict'

export async function checkVirtualServicePicker(page, localOrigin) {
  const services = Array.from({ length: 15 }, (_, i) => ({
    slug: `demo${i}`,
    name: `Demo ${i}`,
    name_fa: `نمونه ${i}`,
    total_qty: i,
  }))
  let policy = { show_all: true, selected: ['absent'] }
  const writes = []
  await page.route('**/api/v1/admin/virtual-numbers/services', (route) => {
    const request = route.request()
    if (request.method() === 'POST') {
      policy = request.postDataJSON()
      writes.push(policy)
      return route.fulfill({ json: { code: 200, data: policy } })
    }
    return route.fulfill({ json: { code: 200, data: { services, ...policy } } })
  })
  await page.route(
    '**/api/v1/admin/virtual-numbers/countries?service=demo14',
    (route) =>
      route.fulfill({
        json: {
          code: 200,
          data: [
            {
              country: 'france',
              country_name_fa: 'فرانسه',
              country_code: 'fr',
              total_stock: 8,
              cheapest_price_toman: 10000,
              operators: ['virtual1', 'virtual2'].map((operator) => ({
                operator,
                price_toman: 10000,
                count: 4,
                rate: 95,
              })),
            },
          ],
        },
      }),
  )
  await page.goto(`${localOrigin}/admin/dashboard?tab=products`)
  await page
    .getByRole('button', { name: 'شماره‌های مجازی (5SIM)', exact: true })
    .click({ timeout: 9000 })
  await page.waitForURL('**/admin/dashboard?tab=virtual-numbers')
  const picker = page.getByRole('region', { name: 'سرویس‌های قابل نمایش' })
  const toggle = (name) => picker.getByRole('switch', { name, exact: true })
  const save = picker.getByRole('button', { name: 'ذخیره نمایش سرویس‌ها' })
  await toggle('نمایش همه سرویس‌ها').click({ timeout: 7000 })
  assert.equal(await picker.getByRole('listitem').count(), 12)
  await toggle('نمایش demo1').click()
  const search = picker.getByRole('textbox', {
    name: 'جستجوی سرویس شماره مجازی',
  })
  await search.fill('demo14')
  await toggle('نمایش demo14').click({ timeout: 3000 })
  const open = () =>
    picker.getByRole('button', { name: 'کشورها و اپراتورهای demo14' }).click()
  const expand = () =>
    picker.getByRole('button', { name: 'اپراتورهای france' }).click()
  await open()
  await toggle('نمایش همه کشورها').click()
  await toggle('نمایش کشور france').click()
  await expand()
  await toggle('france · virtual2').click()
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 })
    assert.ok(
      await picker.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      `country layout ${width}`,
    )
  }
  assert.equal(writes.length, 0)
  await save.click()
  await picker.getByRole('button', { name: 'تازه‌سازی فهرست' }).waitFor()
  assert.deepEqual(writes, [
    {
      show_all: false,
      selected: ['absent', 'demo1', 'demo14'],
      rules: { demo14: { france: ['virtual1'] } },
    },
  ])
  await page.reload()
  await search.fill('demo14')
  await open()
  await expand()
  assert.equal(
    await toggle('france · virtual2').getAttribute('aria-checked'),
    'false',
  )
  await toggle('نمایش همه کشورها').click()
  await picker.getByRole('button', { name: 'بازگشت به سرویس‌ها' }).click()
  await search.fill('')
  await search.press('Enter')
  await toggle('نمایش demo1').waitFor()

  await picker
    .getByRole('button', { name: 'لغو همه انتخاب‌ها' })
    .click({ timeout: 7000 })
  await save.click()
  assert.equal(writes.length, 1)
  await page
    .getByRole('button', { name: 'مخفی کردن همه' })
    .click({ timeout: 4000 })
  await picker.getByRole('button', { name: 'تازه‌سازی فهرست' }).waitFor()
  assert.deepEqual(writes[1], { show_all: false, selected: [], rules: {} })
}
