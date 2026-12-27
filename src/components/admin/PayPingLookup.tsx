import { useState } from 'react'
import { apiService } from '../../services/api'

const statuses: Record<number, string> = {
  0: 'آماده پرداخت',
  5: 'در انتظار تأیید',
  10: 'ناموفق',
  15: 'پرداخت شده، در انتظار تسویه',
  20: 'در حال استرداد',
  25: 'موفق',
  30: 'مسترد شده',
}
export function PayPingLookup() {
  const [kind, setKind] = useState<'payment' | 'withdraw'>('payment')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  async function lookup() {
    setBusy(true)
    setMessage('')
    try {
      const data = await apiService.lookupPayPing(kind, code.trim())
      if (kind === 'payment' && typeof data.paymentStatus === 'number') {
        setMessage(
          `${statuses[data.paymentStatus] ?? 'وضعیت ناشناخته'} · ${data.amount.toLocaleString('fa-IR')} ریال`,
        )
      } else if (kind === 'withdraw' && typeof data.isRepaid === 'boolean') {
        setMessage(
          data.isRepaid ? 'تسویه انجام شده است' : 'تسویه هنوز انجام نشده است',
        )
      } else throw new Error()
    } catch {
      setMessage(
        'استعلام انجام نشد. کد، تنظیمات ذخیره‌شده و دسترسی درگاه را بررسی کنید.',
      )
    } finally {
      setBusy(false)
    }
  }
  return (
    <fieldset
      disabled={busy}
      className="mb-4 min-w-0 rounded-control border border-border p-3 text-xs"
    >
      <legend className="px-2 font-bold">استعلام پی‌پینگ</legend>
      <div className="flex flex-wrap gap-2">
        <select
          className="h-11 rounded-control border border-border bg-background px-3"
          aria-label="نوع استعلام"
          value={kind}
          onChange={(e) => {
            setKind(e.target.value === 'withdraw' ? 'withdraw' : 'payment')
            setCode('')
            setMessage('')
          }}
        >
          <option value="payment">گزارش پرداخت</option>
          <option value="withdraw">وضعیت تسویه</option>
        </select>
        <input
          dir="ltr"
          autoComplete="off"
          className="h-11 min-w-0 flex-auto rounded-control border border-border bg-background px-3"
          aria-label="کد استعلام"
          placeholder={kind === 'payment' ? 'کد پرداخت' : 'کد تسویه'}
          value={code}
          maxLength={100}
          onChange={(e) => {
            setCode(e.target.value)
            setMessage('')
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.preventDefault()
          }}
        />
        <button
          type="button"
          className="h-11 rounded-control bg-primary px-4 font-bold text-primary-foreground enabled:hover:bg-primary-hover disabled:bg-muted disabled:text-muted-foreground"
          disabled={!/^[A-Za-z0-9_-]{1,100}$/.test(code.trim()) || busy}
          onClick={lookup}
        >
          {busy ? 'در حال بررسی…' : 'استعلام'}
        </button>
      </div>
      <p role="status" className="mt-2 leading-6">
        {message ||
          'فقط برای مشاهده با تنظیمات ذخیره‌شده است. درخواست واریز ثبت نمی‌شود.'}
      </p>
    </fieldset>
  )
}
