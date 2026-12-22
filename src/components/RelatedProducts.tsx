import { useEffect, useState } from 'react'
import { apiService } from '../services/api'
import type { Product } from '../types'
import { ProductCard } from './ProductCard'

export function RelatedProducts({ product }: { product: Product }) {
  const ids = product.storefront?.related_ids
  const [items, setItems] = useState<Product[]>([])
  const [failed, setFailed] = useState(false)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    if (!ids?.length) return
    let current = true
    setFailed(false)
    apiService
      .getProducts()
      .then((list) => {
        if (!current) return
        const lookup = new Map(list.map((p) => [String(p.id), p]))
        setItems(
          [...new Set(ids)].flatMap((id) => {
            const match = lookup.get(id)
            return match?.slug && match.id !== product.id ? [match] : []
          }),
        )
      })
      .catch(() => {
        if (current) setFailed(true)
      })
    return () => {
      current = false
    }
  }, [ids, product.id, attempt])
  if (!ids?.length || (!items.length && !failed)) return null
  return (
    <section aria-label="محصولات مشابه" className="space-y-4">
      <h2 className="font-black text-lg">محصولات مشابه</h2>
      {failed ? (
        <button
          className="border rounded-control p-3"
          type="button"
          onClick={() => retry((n) => n + 1)}
        >
          تلاش دوباره برای نمایش محصولات مشابه
        </button>
      ) : (
        <div className="catalog-grid">
          {items.map((item) => (
            <ProductCard key={item.id} product={item} onSelect={() => {}} />
          ))}
        </div>
      )}
    </section>
  )
}
