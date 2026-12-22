import { expect, test } from 'bun:test'
import { getSiteBrandName, supportUrl, updateBrand } from '../src/utils/brand'

test('partial settings preserve brand and explicit clears remove stale values', () => {
  updateBrand({ site_name_fa: ' مثال ', site_name_en: 'Example' })
  updateBrand({ support_telegram: '@helpdesk' })
  expect(getSiteBrandName()).toBe('مثال')
  updateBrand({ site_name_fa: '' })
  expect(getSiteBrandName()).toBe('Example')
  updateBrand({ site_name_en: '' })
  expect(getSiteBrandName()).toBe('فروشگاه')
})
test('support goes to configured handle or internal tickets', () => {
  for (const value of ['@helpdesk', 'https://t.me/helpdesk/', 'helpdesk'])
    expect(supportUrl(value)).toBe('https://t.me/helpdesk')
  for (const value of ['', 'https://other.invalid', 'javascript:alert(1)'])
    expect(supportUrl(value)).toBe('/profile?tab=support')
})
