import { useState } from 'react'
import { Link } from 'react-router-dom'
import { offer, unavailable } from '../lib/catalog'
import { apiService } from '../services/api'
import type { Product } from '../types'
import { formatToman } from '../utils/formatters'
export function RelatedProducts({ product }: { product: Product }) {
  const [list, setList] = useState<Product[]>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  async function load() {
    setBusy(true)
    setError(false)
    try {
      const items = await apiService.getProducts()
      setList(
        items
          .filter(
            (p) =>
              p.slug &&
              p.slug !== product.slug &&
              !unavailable(p) &&
              (product.group_tag
                ? p.group_tag === product.group_tag
                : p.category === product.category),
          )
          .slice(0, 3),
      )
    } catch {
      setError(true)
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="mb-6 text-sm">
      {!list ? (
        <button
          type="button"
          disabled={busy}
          onClick={load}
          className="px-4 h-11 rounded-control border bg-card"
        >
          {busy
            ? 'در حال دریافت…'
            : error
              ? 'تلاش دوباره'
              : 'مشاهدهٔ محصولات هم‌گروه'}
        </button>
      ) : list.length ? (
        <>
          <h2 className="font-bold mb-3">محصولات هم‌گروه</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {list.map((p) => (
              <Link
                className="rounded-surface bg-card border p-4 hover:border-foreground"
                key={p.id}
                to={`/products/${p.slug}`}
              >
                {p.title_fa}
                <p className="text-muted-foreground text-xs mt-3">
                  {formatToman(offer(p).effectivePrice)} تومان
                </p>
              </Link>
            ))}
          </div>
        </>
      ) : (
        <p>محصول موجود دیگری در این گروه نیست.</p>
      )}
    </section>
  )
}
