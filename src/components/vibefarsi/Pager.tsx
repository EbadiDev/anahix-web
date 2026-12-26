import { useState } from 'react'
import { toPersianDigits } from '../../utils/formatters'

interface Props {
  total: number
  size: number
  page: number
  onChange: (value: number) => void
  busy?: boolean
}
export function pageRows<T>(rows: T[], page: number, size: number) {
  const current = Math.max(1, Math.min(page, Math.ceil(rows.length / size)))
  return rows.slice((current - 1) * size, current * size)
}
export function Pager({ total, size, page, onChange, busy }: Props) {
  const pages = Math.ceil(total / size)
  if (pages < 2) return null
  const current = Math.min(pages, Math.max(1, page))
  return (
    <nav
      aria-label="صفحه‌بندی نتایج"
      className="flex flex-wrap items-center justify-between gap-2 py-3 px-1 text-xs"
    >
      <button
        type="button"
        className="min-h-11 rounded-control border bg-card px-3 hover:bg-muted disabled:opacity-50"
        disabled={busy || current === 1}
        onClick={() => onChange(current - 1)}
      >
        قبلی
      </button>
      <span className="text-center leading-5" aria-live="polite">
        صفحه {toPersianDigits(current)} از {toPersianDigits(pages)}
        <small className="block text-muted-foreground">
          {toPersianDigits((current - 1) * size + 1)} تا{' '}
          {toPersianDigits(Math.min(current * size, total))} از{' '}
          {toPersianDigits(total)}
        </small>
      </span>
      <button
        type="button"
        className="min-h-11 rounded-control border bg-card px-3 hover:bg-muted disabled:opacity-50"
        disabled={busy || current === pages}
        onClick={() => onChange(current + 1)}
      >
        بعدی
      </button>
    </nav>
  )
}

// Only for lists fetched in full. Server-paginated tables use Pager directly.
export function useLocalPage(...filters: string[]) {
  const key = JSON.stringify(filters)
  const [state, setState] = useState({ key, page: 1 })
  if (state.key !== key) setState({ key, page: 1 })
  const page = state.key === key ? state.page : 1
  const size = 12
  function current(total: number) {
    return Math.max(1, Math.min(page, Math.ceil(total / size)))
  }
  return {
    rows: <T,>(data: T[]) => pageRows(data, page, size),
    offset: (total: number) => (current(total) - 1) * size,
    controls: (total: number) => (
      <Pager
        size={size}
        total={total}
        page={current(total)}
        onChange={(value) => setState({ key, page: value })}
      />
    ),
  }
}
