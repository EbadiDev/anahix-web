import { useEffect, useMemo, useState } from 'react'
import { usePreference } from '../../hooks/usePreference'
import type { Order } from '../../types'
import { toPersianDigits } from '../../utils/formatters'

function today() {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Tehran',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}
export function useExpiry(userId: string) {
  const [raw, store] = usePreference(`expiry-${userId}`, '{}')
  const [date, setDate] = useState(today)
  useEffect(() => {
    const timer = setInterval(() => setDate(today()), 60000)
    return () => clearInterval(timer)
  }, [])
  const dates = useMemo<Record<string, string>>(() => {
    try {
      const data: unknown = JSON.parse(raw)
      if (!data || typeof data !== 'object' || Array.isArray(data)) return {}
      return Object.fromEntries(
        Object.entries(data).filter((pair): pair is [string, string] => {
          const d = pair[1]
          return (
            typeof d === 'string' &&
            /^\d{4}-\d{2}-\d{2}$/.test(d) &&
            Number.isFinite(Date.parse(d))
          )
        }),
      )
    } catch {
      return {}
    }
  }, [raw])
  function save(no: string, day: string) {
    const next = { ...dates, [no]: day }
    if (!day) delete next[no]
    store(JSON.stringify(next))
  }
  function days(no: string) {
    return (Date.parse(dates[no]) - Date.parse(date)) / 86400000
  }
  return { dates, save, days }
}
export function ExpiryField({
  order,
  expiry,
}: {
  order: Order
  expiry: ReturnType<typeof useExpiry>
}) {
  const no = order.order_no
  const date = expiry.dates[no]
  const days = expiry.days(no)
  return (
    <details className="text-xs leading-6 rounded-control bg-muted/30 px-3 py-2">
      <summary className="cursor-pointer font-semibold">
        {!date
          ? 'ثبت تاریخ پایان اشتراک'
          : days < 0
            ? 'تاریخ ثبت‌شده گذشته است'
            : days === 0
              ? 'پایان اشتراک امروز'
              : `${toPersianDigits(days)} روز تا پایان اشتراک`}{' '}
        · دستی
      </summary>
      <label className="block mt-2">
        تاریخ میلادی پایان اشتراک
        <input
          dir="ltr"
          className="bg-background border rounded-field p-2 w-full block"
          type="date"
          value={date ?? ''}
          onChange={(e) => expiry.save(no, e.target.value)}
        />
      </label>
      {date && (
        <div className="flex justify-between flex-wrap">
          <span>{new Date(date).toLocaleDateString('fa-IR')}</span>
          <button
            type="button"
            className="underline"
            onClick={() => expiry.save(no, '')}
          >
            حذف تاریخ
          </button>
        </div>
      )}
      <p className="text-muted-foreground">
        فقط روی این مرورگر، به وقت تهران. تاریخ را از سرویس اصلی بگیرید.
      </p>
    </details>
  )
}
export function Upcoming({
  orders,
  userId,
  open,
}: {
  orders: Order[]
  userId: string
  open: () => void
}) {
  const { days } = useExpiry(userId)
  const soon = orders
    .filter((o) => days(o.order_no) >= 0 && days(o.order_no) <= 7)
    .sort((a, b) => days(a.order_no) - days(b.order_no))
  if (!soon.length) return null
  return (
    <section className="bg-card border rounded-surface p-4 text-sm space-y-2">
      <h2 className="font-bold">پایان اشتراک در ۷ روز آینده</h2>
      <p className="text-xs text-muted-foreground">
        طبق تاریخ‌های ثبت‌شده توسط شما
      </p>
      {soon.map((o) => (
        <button
          className="w-full text-start flex flex-wrap gap-2 justify-between rounded-control border p-3 hover:bg-muted"
          type="button"
          key={o.order_no}
          onClick={open}
        >
          <span>{o.product_title}</span>
          <strong>
            {days(o.order_no) === 0
              ? 'امروز'
              : `${toPersianDigits(days(o.order_no))} روز دیگر`}
          </strong>
        </button>
      ))}
    </section>
  )
}
