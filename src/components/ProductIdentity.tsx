import {
  ArrowUpRight,
  Download,
  KeyRound,
  Link2,
  MonitorCheck,
  Package,
  Send,
  TicketCheck,
  UserCheck,
  UsersRound,
} from 'lucide-react'
import { useState } from 'react'
import { method, methods } from '../lib/delivery'
import type { Product } from '../types'
import { ClaudeIcon, CursorIcon, GeminiIcon, OpenAIIcon } from './BrandIcons'

const icons = {
  account: KeyRound,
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
  const Icon = icons[key]
  return (
    <span className="inline-flex items-center gap-1 rounded-control bg-card text-foreground border border-border text-[11px] font-bold px-2 py-1">
      <Icon className="size-3.5 shrink-0" />
      {methods[key]}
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
  const src = product.image_url || product.banner_url
  const cover = src && src !== broken
  const logo = product.icon_url
  const title = product.title_en || product.title_fa
  const Icon = /chatgpt|openai/i.test(title)
    ? OpenAIIcon
    : /claude|anthropic/i.test(title)
      ? ClaudeIcon
      : /gemini/i.test(title)
        ? GeminiIcon
        : /cursor/i.test(title)
          ? CursorIcon
          : null
  return (
    <div className="relative aspect-[5/3] overflow-hidden bg-muted/50 border-b border-border/60">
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
            : 'absolute inset-0 flex flex-col gap-2 items-center justify-center pt-7'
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
          ) : Icon ? (
            <Icon className="size-9" />
          ) : (
            title.trim().slice(0, 1).toUpperCase() || <Package />
          )}
        </div>
        {!cover && (
          <span
            dir="auto"
            className="max-w-[90%] truncate font-semibold text-xs text-muted-foreground"
          >
            {title}
          </span>
        )}
      </div>
    </div>
  )
}
