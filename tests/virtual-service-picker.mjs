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
  await page.goto(`${localOrigin}/admin/dashboard?tab=virtual-numbers`)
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
  assert.equal(writes.length, 0)
  await save.click()
  await picker.getByRole('button', { name: 'تازه‌سازی فهرست' }).waitFor()
  assert.deepEqual(writes, [
    { show_all: false, selected: ['absent', 'demo1', 'demo14'] },
  ])
  await page.reload()
  await picker
    .getByRole('button', { name: 'لغو همه انتخاب‌ها' })
    .click({ timeout: 7000 })
  await save.click()
  assert.equal(writes.length, 1)
  await page
    .getByRole('button', { name: 'مخفی کردن همه' })
    .click({ timeout: 4000 })
  await picker.getByRole('button', { name: 'تازه‌سازی فهرست' }).waitFor()
  assert.deepEqual(writes[1], { show_all: false, selected: [] })
}
