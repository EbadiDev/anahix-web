import type { Order, OrderStatus } from '../types'
import { Tribute } from './Tribute'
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
  return paid(status) ? <Tribute placement="receipt" /> : null
}
export function orderDelivery(o: Order) {
  if (o.delivered_link) return 'لینک فعال‌سازی'
  if (o.delivery_mode === 'INSTANT_ACCOUNT') return 'اکانت آماده'
  if (o.delivery_mode === 'UPGRADE_EXISTING') return 'ارتقای حساب شخصی'
  return o.delivered_items?.length ? 'محتوای دیجیتال' : 'طبق مشخصات محصول'
}
const statusHint: Record<OrderStatus, string> = {
  PENDING_PAYMENT:
    'پرداخت هنوز تأیید نشده است. پیش از پرداخت دوباره، وضعیت سفارش را بررسی کنید.',
  PAID: 'پرداخت ثبت شد. سفارش در انتظار آماده‌سازی است.',
  ALLOCATING_INVENTORY: 'در حال تخصیص موجودی به سفارش شما هستیم.',
  OPERATOR_QUEUE:
    'سفارش در صف اپراتور است. اگر تأیید شما لازم شود، همین‌جا اعلام می‌شود.',
  PROCESSING:
    'آماده‌سازی شروع شده است. برای دریافت اطلاعات، همین صفحه را بررسی کنید.',
  WAITING_CUSTOMER_2FA:
    'برای ادامه، درخواست تأیید این سفارش را در صفحه پیگیری بررسی کنید.',
  COMPLETED: 'تحویل ثبت شده است. راهنمای هر قلم را پیش از استفاده بخوانید.',
  REFUNDED: 'بازگشت وجه ثبت شده است. سوابق تراکنش‌ها را بررسی کنید.',
  FAILED:
    'سفارش تکمیل نشده است. در صورت کسر وجه، شماره سفارش را برای پشتیبانی بفرستید.',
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
      <p className="mt-3 px-3 text-xs text-muted-foreground leading-6">
        {statusHint[status]}
      </p>
    </section>
  )
}
