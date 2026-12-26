import {
  BadgeCheck,
  BadgeDollarSign,
  BadgePercent,
  Headset,
  ShieldCheck,
  Tag,
  Truck,
  Zap,
} from 'lucide-react'

function iconFor(label: string) {
  const key = label.replaceAll('ي', 'ی').replaceAll('ك', 'ک')
  if (/بازگشت وجه|بازپرداخت|استرداد|refund/i.test(key)) return BadgeDollarSign
  if (/اصالت|گارانتی|ضمانت|امنیت|warranty/i.test(key)) return ShieldCheck
  if (/قانونی|اورجینال|معتبر|رسمی|original/i.test(key)) return BadgeCheck
  if (/ثانیه|آنی|فوری|لحظه|instant/i.test(key)) return Zap
  if (/تحویل|ارسال|delivery/i.test(key)) return Truck
  if (/پشتیبانی|support/i.test(key)) return Headset
  if (/تخفیف|discount/i.test(key)) return BadgePercent
  return Tag
}

function labels(raw: string) {
  try {
    const data: unknown = JSON.parse(raw)
    if (Array.isArray(data))
      return [
        ...new Set(
          data
            .filter((v): v is string => typeof v === 'string')
            .map((v) => v.trim())
            .filter(Boolean),
        ),
      ]
  } catch {
    /* Malformed optional metadata must not block the product. */
  }
  return []
}

export function ProductBadges({
  raw,
  compact = false,
}: {
  raw?: string
  compact?: boolean
}) {
  const items = raw ? labels(raw) : []
  if (!items.length) return null
  const badges = items.map((label) => {
    const Icon = iconFor(label)
    return (
      <span
        data-product-badge=""
        key={label}
        className={`inline-flex min-w-0 max-w-full items-center rounded-control bg-secondary text-foreground font-bold border border-border ${compact ? 'gap-1 text-[11px] px-2 py-1' : 'gap-1.5 text-xs py-1 px-3'}`}
      >
        <Icon aria-hidden="true" className="size-3.5 shrink-0 text-brand" />
        <span dir="auto" className="[overflow-wrap:anywhere]">
          {label}
        </span>
      </span>
    )
  })
  return compact ? (
    <div className="flex flex-wrap gap-1 pt-0.5">{badges}</div>
  ) : (
    badges
  )
}
