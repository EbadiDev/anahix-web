import { useEffect, useState } from 'react'
import {
  type InboxPolicy,
  inboxPolicy,
  kinds,
} from '../../services/inboxPolicy'
import { useNotification } from '../vibefarsi/NotificationContext'
import { ToggleSwitch } from '../vibefarsi/ToggleSwitch'

export const inboxLabels = {
  enabled: 'ارسال پیام به صندوق کاربران',
  automatic: 'پیام‌های خودکار در اولین بازدید',
  system: 'سیستمی و خوشامدگویی',
  security: 'امنیت حساب',
  loyalty: 'باشگاه مشتریان',
  order: 'سفارش و فاکتور',
}

export function InboxPolicyPanel({
  policy,
  onChange,
}: {
  policy: InboxPolicy | null
  onChange: (p: InboxPolicy) => void
}) {
  const [busy, setBusy] = useState(true)
  const { error, success } = useNotification()
  useEffect(() => {
    let current = true
    inboxPolicy()
      .then((p) => {
        if (current) onChange(p)
      })
      .catch(() => {})
      .finally(() => {
        if (current) setBusy(false)
      })
    return () => {
      current = false
    }
  }, [onChange])

  async function update(next?: InboxPolicy) {
    setBusy(true)
    try {
      onChange(await inboxPolicy(next))
      if (next) success('تنظیمات پیام‌ها ذخیره شد')
    } catch {
      error(
        'تنظیمات پیام‌ها به‌روز نشد',
        'اتصال را بررسی کنید و دوباره تلاش کنید.',
      )
    } finally {
      setBusy(false)
    }
  }

  if (!policy)
    return busy ? (
      <p role="status">در حال دریافت تنظیمات پیام‌ها…</p>
    ) : (
      <button
        type="button"
        className="text-primary text-sm"
        onClick={() => update()}
      >
        دریافت تنظیمات ناموفق بود. تلاش دوباره
      </button>
    )

  const control = (key: keyof InboxPolicy) => (
    <div
      key={key}
      className="flex items-center justify-between gap-3 rounded-control border border-border/70 px-3 py-3 text-xs font-bold"
    >
      <span>{inboxLabels[key]}</span>
      <ToggleSwitch
        checked={policy[key]}
        ariaLabel={inboxLabels[key]}
        disabled={busy || (key !== 'enabled' && !policy.enabled)}
        onChange={(checked) => update({ ...policy, [key]: checked })}
      />
    </div>
  )
  return (
    <section className="rounded-surface border border-border/80 bg-card p-4 sm:p-5 shadow-surface space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-black">تنظیمات پیام‌های سیستمی</h3>
        <span role="status" className="text-xs text-muted-foreground">
          {busy
            ? 'در حال ذخیره…'
            : policy.enabled && kinds.some((k) => policy[k])
              ? 'ارسال فعال است'
              : 'ارسال متوقف است'}
        </span>
      </div>
      <p className="text-xs leading-6 text-muted-foreground">
        با خاموش کردن ارسال، پیام‌های دستی و خودکار متوقف می‌شوند. پیام‌های قبلی،
        اطلاعیه‌های عمومی و پیامک‌ها تغییری نمی‌کنند.
      </p>
      <div className="grid gap-3 md:grid-cols-2">
        {control('enabled')}
        {control('automatic')}
      </div>
      <h4 className="text-xs font-bold">نوع پیام‌های مجاز</h4>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {kinds.map(control)}
      </div>
      <p className="text-xs leading-6 text-muted-foreground">
        در اولین بازدید از صندوق خالی فقط پیام‌های مجاز خوشامدگویی، امنیت و
        باشگاه مشتریان به‌صورت خودکار ارسال می‌شوند. پیام سفارش و فاکتور را مدیر
        می‌فرستد. تغییرات هر کلید بلافاصله ذخیره می‌شود.
      </p>
    </section>
  )
}
