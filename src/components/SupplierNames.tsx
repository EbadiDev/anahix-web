import { Store } from 'lucide-react'
import { toPersianDigits } from '../utils/formatters'

export function SupplierNames({
  names,
  compact = false,
}: {
  names?: string[] | null
  compact?: boolean
}) {
  if (!Array.isArray(names)) return null
  const suppliers = [
    ...new Set(
      names.flatMap((name) =>
        typeof name === 'string' && name.trim() ? [name.trim()] : [],
      ),
    ),
  ]
  if (!suppliers.length) return null
  const shown = compact ? suppliers.slice(0, 2) : suppliers
  return (
    <div
      data-suppliers={compact ? 'summary' : 'list'}
      className="min-w-0 space-y-2 text-xs leading-5 [overflow-wrap:anywhere]"
    >
      <div className="flex items-center gap-1.5 font-semibold text-muted-foreground">
        <Store aria-hidden className="size-4 text-primary" />
        {toPersianDigits(suppliers.length)} تأمین‌کننده
      </div>
      <ul className="flex flex-wrap gap-1.5">
        {shown.map((name) => (
          <li
            key={name}
            className="inline-flex max-w-full items-center gap-1.5 rounded-control border bg-secondary px-2 py-1 font-semibold"
          >
            {!compact && (
              <span
                aria-hidden
                className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"
              >
                {Array.from(name)[0]}
              </span>
            )}
            <bdi>{name}</bdi>
          </li>
        ))}
        {shown.length < suppliers.length && (
          <li className="self-center text-muted-foreground">
            و {toPersianDigits(suppliers.length - shown.length)} مورد دیگر
          </li>
        )}
      </ul>
    </div>
  )
}
