import { expect, test } from 'bun:test'
import { isActiveOrder, orderLabels } from '../src/lib/orderState'
import type { OrderStatus } from '../src/types'

test('Only pending and processing orders contribute to the header counter', () => {
  const active = (Object.keys(orderLabels) as OrderStatus[]).filter((status) =>
    isActiveOrder({ status }),
  )
  expect(active.sort()).toEqual([
    'ALLOCATING_INVENTORY',
    'OPERATOR_QUEUE',
    'PAID',
    'PENDING_PAYMENT',
    'PROCESSING',
    'WAITING_CUSTOMER_2FA',
  ])
})
