import { expect, test } from 'bun:test'
import { fit } from '../src/lib/media'

test('storefront images preserve aspect and never upscale', () => {
  expect(fit(2400, 1440, 'product')).toEqual([1200, 720])
  expect(fit(2400, 1260, 'article')).toEqual([1200, 630])
  expect(fit(512, 512, 'icon')).toEqual([256, 256])
  expect(fit(120, 80, 'product')).toEqual([120, 80])
  expect(fit(3000, 1800, 'banner')).toEqual([1500, 900])
})
