import type { Order, OrderStatus } from '../types'
import { type StepItem, Stepper } from './vibefarsi/Stepper'
export const paid = (s: OrderStatus) =>
  [
    'PAID',
    'PROCESSING',
    'WAITING_CUSTOMER_2FA',
    'ALLOCATING_INVENTORY',
    'OPERATOR_QUEUE',
    'COMPLETED',
  ].includes(s)
export function ThankYou({ status }: { status: OrderStatus }) {
  return paid(status) ? (
    <p className="flex items-center gap-2 text-xs text-foreground">
      <span
        aria-hidden="true"
        className="rounded-full bg-pink-50 text-pink-700 px-2 py-1"
      >
        🎀
      </span>
      از خریدتان ممنونیم
    </p>
  ) : null
}
export function orderDelivery(o: Order) {
  if (o.delivered_link) return 'لینک فعال‌سازی'
  if (o.delivery_mode === 'INSTANT_ACCOUNT') return 'اکانت آماده'
  if (o.delivery_mode === 'UPGRADE_EXISTING') return 'ارتقای حساب شخصی'
  return o.delivered_items?.length ? 'محتوای دیجیتال' : 'طبق مشخصات محصول'
}
export function OrderProgress({ status }: { status: OrderStatus }) {
  const done = status === 'COMPLETED'
  const stopped = status === 'FAILED' || status === 'REFUNDED'
  const labels = stopped
    ? ['ثبت سفارش', status === 'REFUNDED' ? 'بازگشت وجه' : 'ناموفق یا منقضی']
    : [
        'ثبت سفارش',
        'پرداخت',
        status === 'WAITING_CUSTOMER_2FA' ? 'تأیید کاربر' : 'آماده‌سازی',
        'تحویل',
      ]
  const current = stopped ? 1 : done ? 4 : paid(status) ? 2 : 1
  const steps: StepItem[] = labels.map((title, i) => ({
    title,
    number: i + 1,
    status: i < current ? 'completed' : i === current ? 'current' : 'upcoming',
  }))
  return (
    <section
      aria-label="مراحل سفارش"
      className="rounded-surface border bg-muted/20 py-4 px-1 sm:px-4"
    >
      <Stepper steps={steps} />
    </section>
  )
}
