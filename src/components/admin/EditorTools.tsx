import { useEffect, useRef, useState } from 'react'
import type { AdminProduct, ProductPlan } from '../../types'
import { ConfirmModal } from '../vibefarsi/ConfirmModal'
import { useNotification } from '../vibefarsi/NotificationContext'
export function useEditorGuard(
  open: boolean,
  values: unknown,
  close: () => void,
) {
  const snapshot = JSON.stringify(values)
  const initial = useRef<string | null>(null)
  const [confirm, ask] = useState(false)
  useEffect(() => {
    if (!open) {
      initial.current = null
      ask(false)
    } else if (initial.current === null) initial.current = snapshot
  }, [open, snapshot])
  const dirty = open && initial.current !== null && initial.current !== snapshot
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = true
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])
  return {
    request: () => (dirty ? ask(true) : close()),
    dialog: (
      <ConfirmModal
        isOpen={confirm}
        title="تغییرات ذخیره نشده‌اند"
        message="با بستن فرم، تغییرات ثبت‌نشده از دست می‌روند."
        confirmText="بستن بدون ثبت"
        cancelText="ادامه ویرایش"
        variant="warning"
        onClose={() => ask(false)}
        onConfirm={() => {
          ask(false)
          close()
        }}
      />
    ),
  }
}
type Draft = {
  fa: string
  en: string
  slug: string
  price: number
  description: string
  seo: string
  summary: string
}
export function ProductDraft({
  storageKey,
  value,
  restore,
}: {
  storageKey: string
  value: Draft
  restore: (d: Draft) => void
}) {
  const { success, error } = useNotification()
  function run(action: 'save' | 'restore' | 'clear') {
    try {
      if (action === 'save')
        sessionStorage.setItem(storageKey, JSON.stringify(value))
      if (action === 'clear') sessionStorage.removeItem(storageKey)
      if (action === 'restore') {
        const raw = sessionStorage.getItem(storageKey)
        if (!raw) {
          error('پیش‌نویس پیدا نشد', 'در این زبانه چیزی ذخیره نشده است.')
          return
        }
        const data = JSON.parse(raw)
        if (
          !data ||
          !Number.isFinite(data.price) ||
          !['fa', 'en', 'slug', 'description', 'seo', 'summary'].every(
            (k) => typeof data[k] === 'string',
          )
        )
          throw Error()
        restore(data)
      }
      success(
        action === 'save'
          ? 'پیش‌نویس در این زبانه ذخیره شد'
          : action === 'restore'
            ? 'پیش‌نویس بازیابی شد'
            : 'پیش‌نویس پاک شد',
        '',
      )
    } catch {
      error(
        'دسترسی به پیش‌نویس ممکن نیست',
        'تنظیمات ذخیره‌سازی مرورگر را بررسی کنید.',
      )
    }
  }
  return (
    <details className="rounded-control border p-3">
      <summary className="font-bold cursor-pointer">پیش‌نویس محلی محصول</summary>
      <p className="my-2 leading-6">
        فقط عنوان‌ها، نشانی، قیمت فروش، توضیحات عمومی و سئو تا بستن زبانه نگه
        داشته می‌شوند. بازیابی، همین فیلدها را جایگزین می‌کند. اطلاعات محرمانه را
        وارد نکنید.
      </p>
      <div className="flex flex-wrap gap-2">
        {(['save', 'restore', 'clear'] as const).map((action) => (
          <button
            key={action}
            className="px-3 py-2 border hover:bg-muted rounded-control"
            type="button"
            onClick={() => run(action)}
          >
            {
              {
                save: 'ذخیره پیش‌نویس',
                restore: 'بازیابی پیش‌نویس',
                clear: 'پاک کردن پیش‌نویس',
              }[action]
            }
          </button>
        ))}
      </div>
    </details>
  )
}
export function lowStock(p: AdminProduct) {
  if (!p.is_active || p.stock_mode === 'always_in_stock') return false
  const qty = p.stock_mode === 'manual' ? p.manual_stock : p.available_stock
  return (
    p.stock_mode === 'out_of_stock' || (typeof qty === 'number' && qty <= 5)
  )
}
export function productErrors(input: {
  fa: string
  en: string
  price: number
  min: number
  max: number
  plans: ProductPlan[]
  json: Record<'comparison' | 'guide' | 'faq' | 'plans', string>
}) {
  const errors: Partial<
    Record<
      'general' | 'delivery' | 'plans' | 'comparison' | 'guide' | 'faq',
      string
    >
  > = {}
  if (!input.fa.trim() || !input.en.trim() || !(input.price > 0))
    errors.general = 'عنوان فارسی، عنوان انگلیسی و قیمت مثبت لازم است.'
  if (input.min < 0 || input.max < input.min)
    errors.delivery = 'بازه زمان تحویل را بررسی کنید.'
  if (input.plans.some((p) => !p.title?.trim() || !(p.price_toman > 0)))
    errors.plans = 'برای هر پلن عنوان و قیمت مثبت وارد کنید.'
  for (const key of Object.keys(input.json) as (keyof typeof input.json)[]) {
    const str = input.json[key]
    if (!str.trim() || (key === 'plans' && input.plans.length)) continue
    try {
      if (
        (key === 'comparison' || key === 'guide') &&
        !/^[[{]/.test(str.trim())
      )
        continue
      const parsed: unknown = JSON.parse(str)
      if (
        key === 'faq' &&
        (!Array.isArray(parsed) ||
          parsed.some(
            (item) =>
              typeof item?.question !== 'string' ||
              typeof item?.answer !== 'string' ||
              !item.question.trim() ||
              !item.answer.trim(),
          ))
      )
        errors.faq = 'برای هر پرسش، متن پرسش و پاسخ لازم است.'
      if (key === 'plans' && !Array.isArray(parsed))
        errors.plans = 'فهرست پلن‌ها معتبر نیست.'
    } catch {
      errors[key] = 'ساختار JSON معتبر نیست.'
    }
  }
  return errors
}
