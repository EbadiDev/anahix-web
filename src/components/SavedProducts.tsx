import { Heart } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { usePreference } from '../hooks/usePreference'
import { offer, unavailable } from '../lib/catalog'
import { apiService } from '../services/api'
import type { Product, ProductPlan } from '../types'
import { formatToman } from '../utils/formatters'

interface Mark {
  slug: string
  title: string
  plan?: string
  price: number
}
function useMarks() {
  const [raw, save] = usePreference('product-marks', '[]')
  const marks = useMemo<Mark[]>(() => {
    try {
      const parsed = JSON.parse(raw)
      return Array.isArray(parsed)
        ? parsed.filter(
            (m) =>
              typeof m?.slug === 'string' &&
              typeof m.title === 'string' &&
              (!m.plan || typeof m.plan === 'string') &&
              Number.isFinite(m.price),
          )
        : []
    } catch {
      return []
    }
  }, [raw])
  return { marks, save: (list: Mark[]) => save(JSON.stringify(list)) }
}
export function SaveProduct({
  product,
  plan,
}: {
  product: Product
  plan?: ProductPlan | null
}) {
  const { marks, save } = useMarks()
  const slug = product.slug
  if (!slug) return null
  const current = marks.find((m) => m.slug === slug && m.plan === plan?.id)
  return (
    <button
      type="button"
      aria-pressed={!!current}
      onClick={() =>
        save(
          current
            ? marks.filter((m) => m !== current)
            : [
                {
                  slug,
                  title: product.title_fa + (plan ? ` · ${plan.title}` : ''),
                  plan: plan?.id,
                  price: offer(product, plan).effectivePrice,
                },
                ...marks,
              ],
        )
      }
      className="inline-flex items-center gap-2 text-xs rounded-control border px-3 py-2 hover:bg-muted"
    >
      <Heart size={15} className={current ? 'fill-current text-brand' : ''} />
      {current ? 'حذف از ذخیره‌های این مرورگر' : 'ذخیره در این مرورگر'}
    </button>
  )
}
export function SavedProducts() {
  const { marks, save } = useMarks()
  const [data, setData] = useState<Product[] | null>(null)
  const [failed, fail] = useState(false)
  const [reload, retry] = useState(0)
  const hasMarks = marks.length > 0
  useEffect(() => {
    if (!hasMarks) return
    const ctrl = new AbortController()
    fail(false)
    apiService
      .getProducts(undefined, ctrl.signal)
      .then((rows) => {
        if (!ctrl.signal.aborted) setData(rows)
      })
      .catch(() => {
        if (!ctrl.signal.aborted) fail(true)
      })
    return () => ctrl.abort()
  }, [hasMarks, reload])
  const catalog = useMemo(
    () => new Map(data?.map((product) => [product.slug, product])),
    [data],
  )
  return (
    <section className="rounded-surface border bg-card p-4 sm:p-5 space-y-3 text-xs leading-6">
      <h3 className="font-bold text-sm">محصولات ذخیره‌شده در این مرورگر</h3>
      {!hasMarks && (
        <p>برای بررسی تغییر قیمت و موجودی، در صفحه محصول روی قلب بزنید.</p>
      )}
      {failed && (
        <button
          type="button"
          className="underline"
          onClick={() => retry(reload + 1)}
        >
          دریافت قیمت‌ها ناموفق بود، تلاش دوباره
        </button>
      )}
      {marks.map((m) => {
        const p = catalog.get(m.slug)
        const plan = m.plan ? p?.plans?.find((v) => v.id === m.plan) : null
        const price =
          p && (!m.plan || plan) ? offer(p, plan).effectivePrice : null
        const delta = price === null ? null : price - m.price
        return (
          <div
            key={JSON.stringify([m.slug, m.plan])}
            className="flex items-center justify-between flex-wrap gap-2 border-t pt-3"
          >
            <div className="min-w-0 break-words">
              <Link
                className="font-bold underline"
                to={`/products/${encodeURIComponent(m.slug)}`}
              >
                {m.title}
              </Link>
              <p>هنگام ذخیره {formatToman(m.price)} تومان</p>
              {!failed && (
                <p>
                  {!data ? (
                    'دریافت قیمت…'
                  ) : !p || price === null ? (
                    'محصول یا پلن در فهرست فعلی پیدا نشد'
                  ) : unavailable(p) ? (
                    'ناموجود'
                  ) : (
                    <>
                      موجود · {formatToman(price)} تومان ·{' '}
                      {delta
                        ? `${formatToman(Math.abs(delta))} تومان ${delta > 0 ? 'افزایش' : 'کاهش'}`
                        : 'بدون تغییر'}
                    </>
                  )}
                </p>
              )}
            </div>
            <button
              type="button"
              className="rounded-control border px-3 py-1 text-destructive"
              onClick={() => save(marks.filter((v) => v !== m))}
            >
              حذف
            </button>
          </div>
        )
      })}
    </section>
  )
}
