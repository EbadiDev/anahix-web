import { Eye, EyeOff } from 'lucide-react'
import { useEffect, useState } from 'react'
import { usePreference } from '../../hooks/usePreference'
import type { VirtualNumberOrder, WalletLedgerItem } from '../../types'
import { formatToman, toPersianDigits } from '../../utils/formatters'
import { ToggleSwitch } from '../vibefarsi/ToggleSwitch'

export function Balance({
  amount,
  control = false,
}: {
  amount: number
  control?: boolean
}) {
  const [hidden, set] = usePreference('hide-balance')
  const mask = hidden === '1'
  return (
    <span className="inline-flex items-center gap-2">
      {mask ? '•••••' : formatToman(amount)}
      {control && (
        <button
          className="p-1 rounded-control text-muted-foreground hover:bg-muted"
          type="button"
          aria-label={mask ? 'نمایش موجودی' : 'پنهان کردن موجودی'}
          onClick={() => set(mask ? '0' : '1')}
        >
          {mask ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      )}
    </span>
  )
}
export function Readability() {
  const [font, setFont] = usePreference('account-font', '100')
  const [dense, setDense] = usePreference('account-density')
  return (
    <section className="rounded-surface bg-card border p-4 space-y-4 text-sm">
      <label className="flex items-center justify-between gap-2">
        اندازه نوشته‌های حساب
        <select
          value={font}
          onChange={(e) => setFont(e.target.value)}
          className="border rounded-field bg-background p-2"
        >
          <option value="100">معمولی</option>
          <option value="110">بزرگ</option>
          <option value="120">خیلی بزرگ</option>
        </select>
      </label>
      <div className="flex items-center justify-between">
        چیدمان فشرده
        <ToggleSwitch
          checked={dense === '1'}
          onChange={(v) => setDense(v ? '1' : '0')}
          ariaLabel="چیدمان فشرده"
        />
      </div>
      <p className="text-xs text-muted-foreground">
        این تنظیمات روی همین مرورگر ذخیره می‌شود.
      </p>
    </section>
  )
}
export function useAccountLayout() {
  const [font] = usePreference('account-font', '100')
  const [dense] = usePreference('account-density')
  useEffect(() => {
    const root = document.documentElement
    root.dataset.accountSize = ['110', '120'].includes(font) ? font : '100'
    root.dataset.compact = dense
    return () => {
      delete root.dataset.accountSize
      delete root.dataset.compact
    }
  }, [font, dense])
}
export function Countdown({ session: s }: { session: VirtualNumberOrder }) {
  const [now, tick] = useState(Date.now)
  const [fallback] = useState(() => Date.now() + 1000 * s.seconds_remaining)
  const end = Date.parse(s.expires_at) || fallback
  useEffect(() => {
    if (s.status !== 'PENDING') return
    const timer = setInterval(() => tick(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [s.status])
  const left = Math.ceil((end - now) / 1000)
  return s.status === 'RECEIVED' ? (
    'کد دریافت شد'
  ) : left > 0 ? (
    <time dir="ltr" className={left <= 60 ? 'text-destructive' : ''}>
      {toPersianDigits(
        `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`,
      )}
    </time>
  ) : (
    'بررسی وضعیت'
  )
}
export function Spending({ ledger }: { ledger: WalletLedgerItem[] }) {
  const months = new Map<string, number>()
  const calendar = new Intl.DateTimeFormat('fa-IR', {
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Tehran',
  })
  for (const row of [...ledger].sort(
    (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at),
  )) {
    if (
      !['PURCHASE_NUMBER', 'PURCHASE_PRODUCT'].includes(row.type) ||
      row.status !== 'SUCCESS' ||
      !Number.isFinite(Date.parse(row.created_at))
    )
      continue
    const key = calendar.format(new Date(row.created_at))
    months.set(key, (months.get(key) ?? 0) + Math.abs(row.amount_toman))
  }
  const rows = [...months].slice(0, 6)
  if (!rows.length) return null
  const max = Math.max(1, ...rows.map((r) => r[1]))
  return (
    <section className="rounded-surface bg-card border p-5 space-y-4 text-xs">
      <h3 className="font-bold text-sm">خریدهای موفق ماهانه</h3>
      <p className="text-muted-foreground">
        بر اساس تراکنش‌های دریافتی کیف پول، پیش از کسر استردادها
      </p>
      {rows.map(([month, value]) => (
        <div key={month}>
          <div className="flex flex-wrap justify-between gap-2 mb-2">
            <span>{month}</span>
            <strong>{formatToman(value)} تومان</strong>
          </div>
          <div className="bg-muted h-2 rounded-full">
            <div
              className="bg-brand h-full rounded-full"
              style={{ width: `${(value / max) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </section>
  )
}
