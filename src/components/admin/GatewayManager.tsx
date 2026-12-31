import { useState } from 'react'
import { apiService } from '../../services/api'
import type { PaymentGateway } from '../../types'
import { refreshPayments } from '../../usePayments'
import { ConfirmModal } from '../vibefarsi/ConfirmModal'
const types: Record<string, string> = {
  zarinpal: 'زرین‌پال',
  payping: 'پی‌پینگ',
  card_to_card: 'کارت به کارت',
  crypto: 'ارز دیجیتال',
}
export function GatewayManager({
  items,
  reload,
}: {
  items: PaymentGateway[]
  reload: () => Promise<void>
}) {
  const [selected, set] = useState('')
  const [name, rename] = useState('')
  const [busy, wait] = useState(false)
  const [message, report] = useState('')
  const [remove, ask] = useState<PaymentGateway>()
  const available = Object.keys(types).filter(
    (key) => !items.some((p) => p.platform === key),
  )
  const platform = available.includes(selected) ? selected : available[0]
  async function submit(item?: PaymentGateway) {
    wait(true)
    report('')
    try {
      const response = await fetch(
        '/api/v1/admin/payments' + (item ? '/' + item.id : ''),
        {
          method: item ? 'DELETE' : 'POST',
          headers: {
            Authorization: 'Bearer ' + apiService.getAdminToken(),
            'Content-Type': 'application/json',
          },
          body: item
            ? undefined
            : JSON.stringify({
                platform,
                name: name.trim() || types[platform],
              }),
        },
      )
      const j = await response.json()
      if (!response.ok || j.code !== 200)
        throw Error(j.msg || 'عملیات انجام نشد')
      await Promise.all([reload(), refreshPayments()])
      rename('')
      report(
        item
          ? 'درگاه حذف شد.'
          : 'درگاه اضافه شد. تنظیمات آن را پیش از فعال‌سازی تکمیل کنید.',
      )
    } catch (e) {
      report(e instanceof Error ? e.message : 'خطای ارتباط')
    } finally {
      wait(false)
      ask(undefined)
    }
  }
  const field = 'bg-background rounded-control px-3 py-2 border'
  return (
    <div className="space-y-3 text-xs">
      <div className="flex flex-wrap items-center gap-2">
        <strong>افزودن درگاه</strong>
        {platform ? (
          <>
            <select
              className={field}
              aria-label="نوع درگاه"
              value={platform}
              onChange={(e) => set(e.target.value)}
            >
              {available.map((k) => (
                <option key={k} value={k}>
                  {types[k]}
                </option>
              ))}
            </select>
            <input
              className={field}
              maxLength={100}
              placeholder="نام نمایشی"
              value={name}
              onChange={(e) => rename(e.target.value)}
            />
            <button
              type="button"
              className="rounded-control bg-brand text-white px-4 py-2"
              disabled={busy}
              onClick={() => submit()}
            >
              افزودن درگاه
            </button>
          </>
        ) : (
          <span>همه انواع پشتیبانی‌شده اضافه شده‌اند.</span>
        )}
      </div>
      <p className="text-muted-foreground">
        برای حذف، ابتدا درگاه را غیرفعال و ذخیره کنید. کیف پول قابل حذف نیست.
      </p>
      <div className="flex gap-2 flex-wrap">
        {items
          .filter((p) => p.platform !== 'balance')
          .map((p) => (
            <button
              key={p.id}
              type="button"
              className={
                field + ' text-red-600 dark:text-red-400 disabled:opacity-50'
              }
              disabled={busy || p.enable}
              onClick={() => ask(p)}
            >
              حذف {p.name_fa || p.name}
            </button>
          ))}
      </div>
      <p role="status">{message}</p>
      {remove && (
        <ConfirmModal
          loading={busy}
          isOpen={true}
          title="حذف درگاه"
          message={
            'درگاه ' + remove.name + ' حذف شود؟ سوابق سفارش‌ها حفظ می‌شوند.'
          }
          onClose={() => ask(undefined)}
          onConfirm={() => submit(remove)}
        />
      )}
    </div>
  )
}
