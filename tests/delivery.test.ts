import { expect, test } from 'bun:test'
import { method, modeFor } from '../src/lib/delivery'

test('delivery method is independent of speed', () => {
  expect(modeFor({})).toBe('UNSPECIFIED')
  expect(method({ delivered_payload_type: 'credentials_pair' })).toBe('account')
  expect(method({ delivery_method_text: 'دعوت به خانواده' })).toBe('family')
  expect(method({ delivery_method_text: 'لینک تبدیل حساب' })).toBe('activation')
  expect(method({ delivered_payload_type: 'activation_link' })).toBe('link')
  expect(method({ required_customer_input: 'telegram_username' })).toBe(
    'telegram',
  )
})
