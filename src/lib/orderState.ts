import type { Order, OrderStatus } from '../types'
export const orderLabels: Record<OrderStatus, string> = {
  PENDING_PAYMENT: 'در انتظار پرداخت',
  PAID: 'پرداخت‌شده',
  PROCESSING: 'در حال پردازش',
  ALLOCATING_INVENTORY: 'تخصیص موجودی',
  OPERATOR_QUEUE: 'در صف اپراتور',
  WAITING_CUSTOMER_2FA: 'نیازمند تأیید شما',
  COMPLETED: 'تحویل داده شده',
  FAILED: 'ناموفق',
  REFUNDED: 'استرداد وجه',
}
export function isActiveOrder(o: Pick<Order, 'status'>) {
  return !['COMPLETED', 'FAILED', 'REFUNDED'].includes(o.status)
}
