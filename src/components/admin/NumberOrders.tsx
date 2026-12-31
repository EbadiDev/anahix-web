import { useState, useEffect } from 'react'
import { apiService } from '../../services/api'
import type { VirtualNumberOrder } from '../../types'
type Purchase = VirtualNumberOrder & {
  operator: string
  customer_phone: string
  base_cost: number
  cost_toman: number
  margin_percent: number
}
const labels = {
  PENDING: 'در انتظار پیامک',
  RECEIVED: 'دریافت پیامک',
  FINISHED: 'تکمیل',
  CANCELED: 'لغو',
  TIMEOUT: 'منقضی',
}
const fmt = (n: number) => n.toLocaleString('fa-IR')
export function NumberOrders() {
  const [page, set] = useState(1)
  const [revision, refresh] = useState(0)
  const [rows, show] = useState<Purchase[]>()
  const [failed, fail] = useState(false)
  const [query, search] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    fail(false)
    show(undefined)
    fetch('/api/v1/admin/virtual-numbers/orders?page=' + page, {
      headers: { Authorization: 'Bearer ' + apiService.getAdminToken() },
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then((j) => {
        if (j.code !== 200) throw Error()
        show(j.data ?? [])
      })
      .catch(() => {
        if (!controller.signal.aborted) fail(true)
      })
    return () => controller.abort()
  }, [page, revision])
  const button =
    'rounded-control border px-3 py-2 bg-background disabled:opacity-50'
  return (
    <section className="p-4 rounded-surface border bg-card space-y-3 mb-5 text-xs">
      <div className="flex flex-wrap gap-3 items-center">
        <h3 className="font-black text-base flex-1">سفارش‌های شماره مجازی</h3>
        <input
          className={button}
          placeholder="جستجو در این صفحه"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <button
          type="button"
          className={button}
          onClick={() => refresh(revision + 1)}
        >
          به‌روزرسانی
        </button>
      </div>
      {failed ? (
        'دریافت سفارش‌ها ناموفق بود'
      ) : !rows ? (
        'در حال دریافت…'
      ) : !rows.length ? (
        'سفارشی ثبت نشده است.'
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-right whitespace-nowrap">
            <thead className="text-muted-foreground">
              <tr>
                {[
                  'سرویس و شماره',
                  'کشور و اپراتور',
                  'خریدار',
                  'خرید',
                  'مبلغ سفارش',
                  'سود ناخالص',
                  'وضعیت',
                  'تاریخ و شناسه',
                ].map((t) => (
                  <th key={t} className="p-2">
                    {t}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows
                .filter((r) =>
                  [
                    r.order_no,
                    r.service,
                    r.service_name_fa,
                    r.phone,
                    r.customer_phone,
                    r.operator,
                    r.country_name_fa,
                  ]
                    .join(' ')
                    .toLowerCase()
                    .includes(query.trim().toLowerCase()),
                )
                .map((r) => (
                  <tr key={r.id} className="border-t [&_td]:p-2">
                    <td>
                      {r.service_name_fa}
                      <br />
                      <bdi>{r.phone}</bdi>
                    </td>
                    <td>
                      {r.country_name_fa}
                      <br />
                      {r.operator}
                    </td>
                    <td>{r.customer_phone}</td>
                    <td>
                      {r.cost_toman ? fmt(r.cost_toman) : '—'}
                      <br />
                      <bdi>${r.base_cost}</bdi>
                    </td>
                    <td>{fmt(r.price_toman)} تومان</td>
                    <td>
                      {r.cost_toman &&
                      !['CANCELED', 'TIMEOUT'].includes(r.status)
                        ? fmt(r.price_toman - r.cost_toman) +
                          ' (' +
                          fmt(r.margin_percent) +
                          '٪)'
                        : '—'}
                    </td>
                    <td>{labels[r.status] || r.status}</td>
                    <td>
                      {new Date(r.created_at).toLocaleString('fa-IR')}
                      <br />
                      <bdi>{r.order_no}</bdi>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
      {(page > 1 || rows?.length === 100) && (
        <div className="flex gap-3">
          <button
            type="button"
            disabled={page === 1}
            onClick={() => set(page - 1)}
          >
            قبلی
          </button>
          {fmt(page)}
          <button
            type="button"
            disabled={rows?.length !== 100}
            onClick={() => set(page + 1)}
          >
            بعدی
          </button>
        </div>
      )}
    </section>
  )
}
