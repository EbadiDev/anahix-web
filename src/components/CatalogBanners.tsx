import { Link } from 'react-router-dom'
import type { BannerItem } from '../types'
import { EditorialImage } from './EditorialImage'

export const catalogSlots = [
  {
    id: 'catalog_top',
    label: 'بالای اشتراک‌ها',
    desc: 'پیش از فیلترهای محصولات فروشگاه',
  },
  {
    id: 'catalog_after',
    label: 'پس از اشتراک‌ها',
    desc: 'بین اشتراک‌ها و پرفروش‌ترین‌ها',
  },
]
export function bannerTarget(raw?: string) {
  const value = raw?.trim() ?? ''
  if (!value || /[\\\s]/.test(value)) return ''
  if (/^\/(?!\/)|^#/.test(value)) return value
  try {
    const url = new URL(value)
    return ['https:', 'http:'].includes(url.protocol) ? url.href : ''
  } catch {
    return ''
  }
}
export function CatalogBanner({
  item,
  preview = false,
}: {
  item: Partial<BannerItem>
  preview?: boolean
}) {
  const to = bannerTarget(item.link_url)
  const content = (
    <div className="relative isolate flex min-h-44 items-center overflow-hidden rounded-surface border border-border bg-muted">
      <EditorialImage
        src={item.image_url}
        alt=""
        loading={preview ? 'eager' : 'lazy'}
        className="absolute inset-0 size-full object-cover"
      />
      <div className="relative w-full bg-gradient-to-l from-black/90 via-black/75 to-black/25 p-5 sm:p-7 text-white self-stretch flex flex-col justify-center items-start gap-2 [overflow-wrap:anywhere]">
        {item.badge_text && (
          <span className="rounded-full bg-black/60 px-3 py-1 text-xs">
            {item.badge_text}
          </span>
        )}
        <strong className="text-lg sm:text-xl">{item.title}</strong>
        {item.subtitle && <p className="text-sm leading-6">{item.subtitle}</p>}
        {to && (
          <span className="mt-1 inline-flex rounded-control bg-white px-4 py-2 text-xs font-bold text-black">
            {item.button_text || 'مشاهده و خرید'} ←
          </span>
        )}
      </div>
    </div>
  )
  return to && !preview ? (
    <Link className="block rounded-surface focus-visible:ring-2" to={to}>
      {content}
    </Link>
  ) : (
    content
  )
}
export function CatalogBanners({
  items,
  position,
}: {
  items: BannerItem[]
  position: string
}) {
  const visible = items.filter(
    (b) => b.position === position && b.is_active !== false,
  )
  return visible.length ? (
    <section
      data-slot={position}
      className="catalog-grid promo-grid"
      aria-label={catalogSlots.find((s) => s.id === position)?.label}
    >
      {visible.map((item) => (
        <CatalogBanner key={item.id} item={item} />
      ))}
    </section>
  ) : null
}
