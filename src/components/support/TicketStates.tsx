import type { TicketStatusType } from '../../types'
export type TicketFilter = 'all' | TicketStatusType
export const states: Record<
  TicketStatusType,
  { title: string; hint: string; style: string }
> = {
  awaiting_admin: {
    title: 'منتظر پشتیبانی',
    hint: 'پیام مشتری در صف پاسخ پشتیبانی است.',
    style: 'text-brand bg-brand/10',
  },
  in_progress: {
    title: 'در حال بررسی',
    hint: 'پشتیبانی در حال بررسی درخواست است.',
    style: 'bg-secondary text-secondary-foreground',
  },
  awaiting_user: {
    title: 'منتظر مشتری',
    hint: 'پشتیبانی منتظر پاسخ مشتری است. پس از ۷ روز بی‌پاسخی، تیکت خودکار بسته می‌شود.',
    style: 'bg-amber-500/10 text-amber-800 dark:text-amber-300',
  },
  resolved: {
    title: 'حل‌شده',
    hint: 'راهکار ارائه شده است. مشتری تا ۳ روز فرصت دارد با ارسال پیام درخواست بررسی مجدد کند.',
    style: 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300',
  },
  closed: {
    title: 'بسته‌شده',
    hint: 'مشتری دیگر نمی‌تواند در این گفت‌وگو پیام بفرستد. برای پیگیری، تیکت جدید ثبت کنید.',
    style: 'bg-muted text-muted-foreground',
  },
}
export const statuses = Object.keys(states) as TicketStatusType[]
export function getStatusBadge(status: TicketStatusType) {
  const item = states[status]
  return (
    <span
      title={item?.hint}
      className={`inline-flex rounded-control px-2 py-1 text-[11px] font-bold whitespace-nowrap ${item?.style ?? 'bg-muted'}`}
    >
      {item?.title ?? 'نامشخص'}
    </span>
  )
}
export function TicketFilters({
  value,
  onChange,
  count,
  customer = false,
}: {
  value: TicketFilter
  onChange: (key: TicketFilter) => void
  count: (key: TicketFilter) => number
  customer?: boolean
}) {
  return (
    <div className="space-y-2">
      <fieldset
        aria-label="وضعیت تیکت‌ها"
        className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2"
      >
        {(['all', ...statuses] as const).map((key) => (
          <button
            type="button"
            key={key}
            aria-pressed={value === key}
            onClick={() => onChange(key)}
            className="min-h-12 rounded-control border border-border bg-card px-2.5 py-2 flex flex-wrap items-center justify-between gap-1 text-xs font-bold hover:bg-muted aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:border-primary transition-colors"
          >
            {key === 'all'
              ? 'همه تیکت‌ها'
              : customer && key === 'awaiting_user'
                ? 'منتظر پاسخ شما'
                : states[key].title}
            <span className="rounded-control bg-foreground/5 px-1 tabular-nums">
              {count(key).toLocaleString('fa-IR')}
            </span>
          </button>
        ))}
      </fieldset>
      {value !== 'all' && (
        <p role="status" className="text-xs leading-6 text-muted-foreground">
          {states[value].hint}
        </p>
      )}
    </div>
  )
}
