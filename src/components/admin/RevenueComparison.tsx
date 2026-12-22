import { useState } from 'react'
import type { AdminBITimeSeriesPoint } from '../../types'
export function RevenueComparison({
  points,
  money,
  usd,
}: {
  points: AdminBITimeSeriesPoint[]
  money: (a: number, b: number) => string
  usd: boolean
}) {
  const [first, setFirst] = useState('')
  const [last, setLast] = useState('')
  if (points.length < 2) return null
  const a = points.find((p) => p.date === first) ?? points[points.length - 2]
  const b = points.find((p) => p.date === last) ?? points[points.length - 1]
  const base = usd ? a.revenue_usdt : a.revenue_toman
  const delta = (usd ? b.revenue_usdt : b.revenue_toman) - base
  return (
    <details className="p-3 rounded-control bg-muted/30 text-xs">
      <summary className="cursor-pointer font-bold">
        مقایسه فروش دو دوره
      </summary>
      <div className="grid gap-3 mt-3 sm:grid-cols-2">
        {[a, b].map((point, i) => (
          <label
            key={i ? 'end' : 'start'}
            className="flex flex-wrap items-center gap-2"
          >
            {i ? 'دوره دوم' : 'دوره اول'}
            <select
              className="p-2 border bg-card rounded-field"
              value={point.date}
              onChange={(e) => (i ? setLast : setFirst)(e.target.value)}
            >
              {points.map((p) => (
                <option value={p.date} key={p.date}>
                  {p.period_label || p.date}
                </option>
              ))}
            </select>
            {money(point.revenue_toman, point.revenue_usdt)}
          </label>
        ))}
      </div>
      <p className="mt-3">
        تغییر فروش{' '}
        {money(
          b.revenue_toman - a.revenue_toman,
          b.revenue_usdt - a.revenue_usdt,
        )}{' '}
        {base > 0 && (
          <bdi>
            {(delta / base).toLocaleString('fa-IR', {
              style: 'percent',
              maximumFractionDigits: 1,
              signDisplay: 'exceptZero',
            })}
          </bdi>
        )}
      </p>
    </details>
  )
}
