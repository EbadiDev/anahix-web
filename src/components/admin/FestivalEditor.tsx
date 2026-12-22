import { Check, Monitor, Smartphone, Ticket } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../../services/api'
import type { CouponItem, ThemeSettings } from '../../types'
import { ConfirmModal } from '../vibefarsi/ConfirmModal'
import { HolidayThemeBanner } from '../vibefarsi/HolidayThemeBanner'
import { useNotification } from '../vibefarsi/NotificationContext'
import { ToggleSwitch } from '../vibefarsi/ToggleSwitch'

const presets = [
  ['نوروز', 'confetti', 'جشنوارهٔ بهاری فروشگاه را در صفحهٔ پیشنهادها ببینید.'],
  ['شب یلدا', 'stars', 'پیشنهادهای ویژهٔ شب یلدا را مقایسه کنید.'],
  ['جمعه سیاه', 'confetti', 'پیشنهادهای جمعه سیاه را در فروشگاه ببینید.'],
  ['حالت عادی', 'none', 'پیش از خرید، مدت اشتراک و شیوهٔ تحویل را بررسی کنید.'],
] as const
function fields(t: ThemeSettings) {
  return {
    event_name: t.event_name || 'حالت عادی',
    event_active: !!t.event_active,
    event_effect: t.event_effect || 'none',
    header_announcement: t.header_announcement || '',
    offers_badge_text: t.offers_badge_text || 'پیشنهادهای فروشگاه',
    offers_title: t.offers_title || 'اشتراک‌های تخفیف‌دار',
    offers_subtitle:
      t.offers_subtitle || 'قیمت و شرایط هر پلن را پیش از خرید بررسی کنید.',
  }
}
type Draft = ReturnType<typeof fields>
function eligible(c: CouponItem) {
  const now = Date.now()
  return (
    c.is_active &&
    (!c.starts_at || Date.parse(c.starts_at) <= now) &&
    (!c.expires_at || Date.parse(c.expires_at) > now) &&
    (!c.max_usage || c.current_usage < c.max_usage)
  )
}
const input =
  'w-full min-w-0 mt-2 rounded-field px-3 py-2.5 bg-background border border-border text-sm font-normal focus-visible:ring-2 focus-visible:ring-ring'
const card =
  'min-w-0 rounded-surface border border-border bg-card p-4 sm:p-5 space-y-4 shadow-surface'
export function FestivalEditor({
  theme,
  coupons,
}: {
  theme: ThemeSettings
  coupons: CouponItem[]
}) {
  const [draft, setDraft] = useState<Draft | null>(null)
  const [mobile, setMobile] = useState(false)
  const [saving, setSaving] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const { success, error } = useNotification()
  const saved = fields(theme)
  const form = draft ?? saved
  const dirty = JSON.stringify(form) !== JSON.stringify(saved)
  const codes = coupons.filter(eligible)
  function update(patch: Partial<Draft>) {
    setDraft({ ...form, ...patch })
  }
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = true
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])
  async function publish() {
    if (saving) return
    setSaving(true)
    try {
      await api.updateAdminThemeSettings(form)
      window.dispatchEvent(
        new CustomEvent('anahix:theme:updated', { detail: form }),
      )
      setDraft(null)
      success(
        'تنظیمات ذخیره شد',
        'نوار بالای سایت و صفحهٔ تخفیف‌ها به‌روزرسانی شدند.',
      )
    } catch {
      error('ذخیره انجام نشد', 'تغییرات فرم حفظ شده‌اند. دوباره تلاش کنید.')
    } finally {
      setSaving(false)
      setConfirm(false)
    }
  }
  return (
    <form
      className="space-y-4 text-xs"
      onSubmit={(e) => {
        e.preventDefault()
        if (!dirty || saving) return
        if (
          Object.values(form).some((v) => typeof v === 'string' && !v.trim())
        ) {
          error('اطلاعات ناقص', 'فیلدهای متنی را کامل کنید.')
          return
        }
        setConfirm(true)
      }}
    >
      <div className="grid xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-4 items-start">
        <div className="min-w-0 space-y-4">
          <section className={card}>
            <div className="flex flex-wrap gap-3 items-center justify-between">
              <h2 className="font-bold text-sm">نوار بالای فروشگاه</h2>
              <div className="flex gap-2 items-center font-bold">
                {form.event_active ? 'حالت جشنواره' : 'نمایش عادی'}
                <ToggleSwitch
                  ariaLabel="نمایش جشنواره"
                  checked={form.event_active}
                  onChange={(event_active) => update({ event_active })}
                />
              </div>
            </div>
            <p className="leading-6 text-muted-foreground">
              الگو فقط فرم را تغییر می‌دهد. در حالت عادی متن نوار بدون عنوان
              جشنواره و جلوه نمایش داده می‌شود.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {presets.map(([name, effect, message]) => {
                const selected =
                  form.event_name === name &&
                  form.event_active === (effect !== 'none')
                return (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      update({
                        event_name: name,
                        event_effect: effect,
                        event_active: effect !== 'none',
                        header_announcement: message,
                      })
                    }
                    className="min-h-11 flex items-center justify-center gap-1 border rounded-control hover:bg-muted aria-pressed:bg-primary aria-pressed:text-primary-foreground font-bold"
                  >
                    {selected && <Check className="size-3" />}
                    {name}
                  </button>
                )
              })}
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="font-bold">
                عنوان مناسبت
                <input
                  required
                  className={input}
                  value={form.event_name}
                  onChange={(e) => update({ event_name: e.target.value })}
                />
              </label>
              <label className="font-bold">
                جلوهٔ نوار
                <select
                  className={input}
                  disabled={!form.event_active}
                  value={form.event_effect}
                  onChange={(e) =>
                    update({
                      event_effect: e.target.value as Draft['event_effect'],
                    })
                  }
                >
                  <option value="none">بدون جلوه</option>
                  <option value="stars">ستاره</option>
                  <option value="snow">برف</option>
                  <option value="confetti">کاغذ رنگی</option>
                </select>
              </label>
            </div>
            <label className="block font-bold">
              پیام نوار بالای سایت
              <textarea
                required
                className={input}
                rows={2}
                value={form.header_announcement}
                onChange={(e) =>
                  update({ header_announcement: e.target.value })
                }
              />
            </label>
            <p className="flex gap-2 items-center text-muted-foreground leading-6">
              <Ticket className="size-4 shrink-0" />
              {codes.length
                ? 'برای افزودن کد به انتهای پیام، آن را انتخاب کنید.'
                : 'کد تخفیف قابل استفاده‌ای در فهرست نیست.'}
            </p>
            <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto">
              {codes.map((c) => (
                <button
                  type="button"
                  className="border rounded-control min-h-10 px-3 hover:bg-muted disabled:opacity-50 max-w-full break-all"
                  dir="ltr"
                  key={c.id}
                  disabled={form.header_announcement
                    .split(/\s+/)
                    .includes(c.code)}
                  onClick={() =>
                    update({
                      header_announcement: `${form.header_announcement.trimEnd()} ${c.code}`,
                    })
                  }
                >
                  {c.code}
                </button>
              ))}
            </div>
          </section>
          <section className={card}>
            <h2 className="font-bold text-sm">صفحهٔ تخفیف‌ها</h2>
            {(
              [
                ['offers_badge_text', 'برچسب'],
                ['offers_title', 'عنوان صفحه'],
                ['offers_subtitle', 'توضیحات'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="block font-bold">
                {label}
                <textarea
                  rows={key === 'offers_subtitle' ? 3 : 1}
                  className={input}
                  required
                  value={form[key]}
                  onChange={(e) => update({ [key]: e.target.value })}
                />
              </label>
            ))}
          </section>
        </div>
        <aside className={`${card} xl:sticky xl:top-20`}>
          <div className="flex flex-wrap justify-between items-center gap-2">
            <h2 className="font-bold text-sm">پیش‌نمایش زنده</h2>
            <div className="flex gap-1">
              {[false, true].map((small) => (
                <button
                  key={String(small)}
                  type="button"
                  aria-label={small ? 'پیش‌نمایش موبایل' : 'پیش‌نمایش دسکتاپ'}
                  aria-pressed={mobile === small}
                  onClick={() => setMobile(small)}
                  className="size-10 rounded-control grid place-items-center aria-pressed:bg-secondary"
                >
                  {small ? (
                    <Smartphone className="size-4" />
                  ) : (
                    <Monitor className="size-4" />
                  )}
                </button>
              ))}
            </div>
          </div>
          <div className={mobile ? 'max-w-[320px] mx-auto' : 'w-full'}>
            <div className="rounded-surface border overflow-hidden bg-background [overflow-wrap:anywhere]">
              {form.event_active ? (
                <HolidayThemeBanner preview theme={{ ...theme, ...form }} />
              ) : (
                <p className="bg-muted px-3 py-2 leading-6">
                  {form.header_announcement}
                </p>
              )}
              <div className="space-y-3 p-5">
                <span className="inline-block px-2 py-1 bg-brand/10 text-brand rounded-control">
                  {form.offers_badge_text}
                </span>
                <h3 className="text-xl leading-9 font-black">
                  {form.offers_title}
                </h3>
                <p className="leading-6 text-muted-foreground">
                  {form.offers_subtitle}
                </p>
              </div>
            </div>
          </div>
          <p className="text-muted-foreground leading-6" role="status">
            {dirty ? 'تغییرات هنوز منتشر نشده‌اند.' : 'تنظیمات فعلی فروشگاه'}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={!dirty || saving}
              className="flex-1 bg-primary text-primary-foreground rounded-control min-h-11 px-4 font-bold disabled:opacity-50"
            >
              ذخیره و انتشار
            </button>
            <button
              type="button"
              onClick={() => setDraft(null)}
              className="border px-3 rounded-control min-h-11 disabled:opacity-50"
              disabled={!dirty || saving}
            >
              بازنشانی
            </button>
          </div>
        </aside>
      </div>
      <ConfirmModal
        isOpen={confirm}
        title="تغییرات منتشر شوند؟"
        message="متن نوار فروشگاه و صفحهٔ تخفیف‌ها بلافاصله به‌روزرسانی می‌شود. این عملیات کد تخفیف جدید نمی‌سازد."
        confirmText="انتشار تغییرات"
        variant="primary"
        onClose={() => {
          if (!saving) setConfirm(false)
        }}
        onConfirm={publish}
        loading={saving}
      />
    </form>
  )
}
