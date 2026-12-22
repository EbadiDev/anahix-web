import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { method, methods } from '../../lib/delivery'
import type { Order } from '../../types'
import { formatToman } from '../../utils/formatters'
export function Secret({ value }: { value: string }) {
  const [visible, set] = useState(false)
  useEffect(() => {
    if (!visible) return
    const timer = setTimeout(() => set(false), 30000)
    return () => clearTimeout(timer)
  }, [visible])
  return (
    <span className="inline-flex flex-wrap items-center gap-2 max-w-full min-w-0 text-xs">
      <bdi className="break-all select-all">{visible ? value : '••••••'}</bdi>
      <button
        type="button"
        aria-pressed={visible}
        className="text-brand underline p-1"
        onClick={() => set(!visible)}
      >
        {visible ? 'پنهان کردن' : 'نمایش مقدار'}
      </button>
    </span>
  )
}
const hints = {
  account:
    'پس از تحویل با اطلاعات دریافتی وارد سرویس شوید و شرایط تغییر رمز را در راهنما بخوانید.',
  upgrade:
    'اشتراک روی حساب خودتان فعال می‌شود. درخواست تأیید را در صفحه پیگیری بررسی کنید.',
  family: 'با حساب مقصد وارد شوید، سپس دعوت عضویت در خانواده را بپذیرید.',
  activation:
    'با حساب مقصد وارد شوید و تبدیل نوع حساب را در لینک دریافتی تأیید کنید.',
  link: 'پیش از باز کردن لینک، حساب مقصد را بررسی کنید و لینک را برای دیگران نفرستید.',
  email: 'ایمیل مقصد و پوشهٔ هرزنامه را بررسی کنید.',
  license: 'کد را در قسمت فعال‌سازی سرویس وارد کنید و آن را محرمانه نگه دارید.',
  download: 'فایل را از لینک سفارش دریافت و راهنمای نصب را مطالعه کنید.',
  direct: 'نتیجه را در حساب سرویس مقصد بررسی کنید.',
  telegram: 'وضعیت سرویس را در حساب تلگرام مقصد بررسی کنید.',
  unknown: 'دستورالعمل هر قلم را در پیگیری سفارش ببینید.',
}
export function DeliveryHelp({ order }: { order: Order }) {
  const items = order.delivered_items?.length
    ? order.delivered_items
    : [
        {
          delivery_type: order.delivered_credentials
            ? 'account'
            : order.delivered_link
              ? 'link'
              : '',
          instructions: '',
          product_title: order.product_title,
        },
      ]
  return (
    <details className="text-xs leading-6 rounded-control bg-muted/40 p-3">
      <summary className="cursor-pointer font-bold">راهنمای تحویل</summary>
      {items.map((item, i) => {
        const rowKey = item.product_title + i
        const kind = method({
          delivered_payload_type: item.delivery_type,
          delivery_method_text: item.delivery_type,
          delivery_mode: items.length === 1 ? order.delivery_mode : undefined,
        })
        return (
          <div className="mt-2 break-words" key={rowKey}>
            <strong>
              {item.product_title} · {methods[kind]}
            </strong>
            <p>{item.instructions || hints[kind]}</p>
          </div>
        )
      })}
    </details>
  )
}
export function Receipt({ order, status }: { order: Order; status: string }) {
  return (
    <>
      <button
        type="button"
        className="text-xs underline p-2"
        onClick={() => window.print()}
      >
        چاپ خلاصه سفارش یا ذخیره PDF
      </button>
      {createPortal(
        <article className="hidden order-receipt" dir="rtl">
          <h1>خلاصه سفارش {order.order_no}</h1>
          <p>{order.product_title}</p>
          <p>{new Date(order.created_at).toLocaleString('fa-IR')}</p>
          <p>وضعیت سفارش · {status}</p>
          <p>مبلغ سفارش · {formatToman(order.amount_toman)} تومان</p>
          <p>این نسخه برای پیگیری شخصی است و اعتبار فاکتور رسمی ندارد.</p>
        </article>,
        document.body,
      )}
    </>
  )
}
