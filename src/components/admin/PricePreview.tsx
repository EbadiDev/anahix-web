import { useState } from 'react'
import type { VirtualNumberCountry } from '../../types'
const fmt = (n: number) => n.toLocaleString('fa-IR')
export function PricePreview({
  countries,
  rate,
  margin,
  base,
  change,
}: {
  countries: VirtualNumberCountry[]
  rate: number
  margin?: number
  base: number
  change: (value?: number) => void
}) {
  const [iso, setIso] = useState('')
  const [operator, setOperator] = useState('')
  const country =
    countries.find((c) => c.country === iso) ??
    countries.find((c) => c.total_stock > 0) ??
    countries[0]
  const op =
    country?.operators.find((o) => o.operator === operator) ??
    country?.operators[0]
  const cost = op?.cost_usd * rate
  const sale = Math.max(
    5000,
    Math.ceil((cost * (1 + (margin ?? base) / 100)) / 500) * 500,
  )
  const field =
    'w-full mt-1 rounded-control bg-background text-foreground border px-3 py-2 min-w-0'
  return (
    <section className="bg-muted/40 border rounded-surface p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-black text-sm">قیمت‌گذاری سرویس</h4>
        <span>
          هر دلار {fmt(rate)} تومان · سود عمومی {fmt(base)}٪
        </span>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <label>
          سود روی خرید (٪)
          <input
            className={field}
            type="number"
            min={0}
            max={1000}
            step="any"
            placeholder={'عمومی · ' + fmt(base)}
            value={margin ?? ''}
            onChange={(e) =>
              change(
                e.target.value === ''
                  ? undefined
                  : Math.max(0, Math.min(1000, e.target.valueAsNumber)),
              )
            }
          />
        </label>
        <label>
          کشور برای محاسبه
          <select
            className={field}
            value={country?.country ?? ''}
            onChange={(e) => {
              setIso(e.target.value)
              setOperator('')
            }}
          >
            {countries.map((c) => (
              <option key={c.country} value={c.country}>
                {c.country_name_fa} · {fmt(c.total_stock)}
              </option>
            ))}
          </select>
        </label>
        <label>
          اپراتور
          <select
            className={field}
            value={op?.operator ?? ''}
            onChange={(e) => setOperator(e.target.value)}
          >
            {country?.operators.map((o) => (
              <option key={o.operator} value={o.operator}>
                {o.operator} · {fmt(o.count)}
              </option>
            ))}
          </select>
        </label>
      </div>
      {op && cost > 0 ? (
        <>
          <div className="grid gap-2 grid-cols-2 lg:grid-cols-4">
            {[
              ['خرید · $' + op.cost_usd, fmt(Math.round(cost))],
              ['فروش', fmt(sale)],
              ['سود ناخالص', fmt(sale - Math.round(cost))],
              ['نرخ موفقیت', op.rate > 0 ? fmt(op.rate) + '٪' : 'بدون داده'],
            ].map(([k, v]) => (
              <div key={k} className="rounded-control bg-card border p-3">
                <div className="text-muted-foreground">{k}</div>
                <strong className="text-base">{v}</strong>
              </div>
            ))}
          </div>
          <p>
            موفقیت ۲۴ ساعت گذشته {op.rate24 ? fmt(op.rate24) + '٪' : 'نامشخص'} ·
            ۷۲ ساعت گذشته {op.rate72 ? fmt(op.rate72) + '٪' : 'نامشخص'}
          </p>
          <p>
            موجودی این اپراتور {fmt(op.count)} عدد · مبلغ‌ها به تومان، با حداقل
            ۵٬۰۰۰ و گرد کردن رو به بالا تا ۵۰۰ تومان.
          </p>
        </>
      ) : (
        <p>برای محاسبه به قیمت معتبر نیاز است.</p>
      )}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="text-brand font-bold underline"
          onClick={() => change()}
        >
          بازگشت به سود عمومی
        </button>
        <span>درصد برای تمام کشورها و اپراتورهای این سرویس ذخیره می‌شود.</span>
      </div>
    </section>
  )
}
