import {
  ArrowUpRight,
  Download,
  KeyRound,
  Link2,
  Mail,
  MonitorCheck,
  Package,
  Send,
  TicketCheck,
  UserCheck,
  UsersRound,
} from 'lucide-react'
import { useState } from 'react'
import { deliveryLabel, method } from '../lib/delivery'
import type { Product } from '../types'

const icons = {
  account: KeyRound,
  email: Mail,
  upgrade: UserCheck,
  activation: ArrowUpRight,
  link: Link2,
  license: TicketCheck,
  family: UsersRound,
  telegram: Send,
  download: Download,
  direct: MonitorCheck,
  unknown: Package,
}
export function DeliveryBadge({ product }: { product: Product }) {
  const key = method(product)
  const label = deliveryLabel(product)
  if (!label) return null
  const Icon = icons[key]
  return (
    <span className="inline-flex items-center gap-1 rounded-control bg-card opaque-surface text-foreground border border-border text-xs font-bold px-2 py-1">
      <Icon className="size-3.5 shrink-0" />
      {label}
    </span>
  )
}
export function ProductArt({
  product,
  priority = false,
}: {
  product: Product
  priority?: boolean
}) {
  const [broken, setBroken] = useState('')
  const [badLogo, setBadLogo] = useState('')
  const src =
    (product.image_url !== product.icon_url && product.image_url) ||
    (product.banner_url !== product.icon_url && product.banner_url) ||
    undefined
  const cover = src && src !== broken
  const logo = product.icon_url
  const title = product.title_en || product.title_fa
  return (
    <div
      data-fallback={!cover || undefined}
      className="product-art relative aspect-[5/3] overflow-hidden bg-muted/50 border-b border-border/60"
    >
      {cover && (
        <img
          alt={product.title_fa}
          width="1200"
          height="720"
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          className="absolute inset-0 size-full object-cover object-center"
          src={src}
          onError={() => setBroken(src)}
        />
      )}
      <div
        className={
          cover
            ? 'absolute bottom-3 start-3'
            : 'absolute inset-0 flex flex-col gap-2 items-center justify-center'
        }
      >
        <div className="grid place-items-center size-14 rounded-surface bg-card text-foreground shadow-surface border border-border text-2xl font-latin font-bold">
          {logo && logo !== badLogo ? (
            <img
              alt=""
              width="40"
              height="40"
              loading={priority ? 'eager' : 'lazy'}
              className="size-10 object-contain"
              src={logo}
              onError={() => setBadLogo(logo)}
            />
          ) : (
            Array.from(title.trim())[0]?.toUpperCase() || <Package />
          )}
        </div>
      </div>
    </div>
  )
}
