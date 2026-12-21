import { expect, test } from 'bun:test'
import { offer, unavailable } from '../src/lib/catalog'

const product = {
  price_toman: 100,
  is_flash_sale: true,
  flash_sale_price_toman: 75,
  flash_sale_end_at: '2026-01-01T00:00:00Z',
}
test('only valid, unexpired discounts apply', () => {
  expect(offer(product, null, 0).effectivePrice).toBe(75)
  expect(
    offer(product, null, Date.parse(product.flash_sale_end_at)).effectivePrice,
  ).toBe(100)
  expect(offer({ ...product, flash_sale_end_at: 'bad' }).discountPercent).toBe(
    0,
  )
  expect(
    offer({ ...product, flash_sale_stock: 1, flash_sale_sold: 1 }, null, 0)
      .isFlashSaleActive,
  ).toBe(false)
})
test('plan price takes priority', () =>
  expect(offer(product, { price_toman: 150 }, 0).effectivePrice).toBe(150))
test('explicit stock rules', () => {
  expect(unavailable({ in_stock: true, available_stock: 0 })).toBe(true)
  expect(
    unavailable({
      in_stock: true,
      available_stock: 0,
      stock_mode: 'always_in_stock',
    }),
  ).toBe(false)
  expect(unavailable({ in_stock: false, stock_mode: 'always_in_stock' })).toBe(
    true,
  )
})
