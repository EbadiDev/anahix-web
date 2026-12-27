import { useState } from 'react'
import type { AdminProduct } from '../../types'
import { SearchInput } from '../vibefarsi/SearchInput'
export function StorefrontFields({
  products,
  current,
  ids,
  onIDs,
}: {
  products: AdminProduct[]
  current?: string
  ids: string[]
  onIDs: (v: string[]) => void
}) {
  const [query, setQuery] = useState('')
  const candidates = products.filter((p) => p.id !== current)
  const visible = candidates.filter(
    (p) =>
      !ids.includes(p.id) &&
      [p.title_fa, p.title, p.slug]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  )
  return (
    <fieldset className="col-span-full rounded-surface border p-4 space-y-4 min-w-0">
      <legend className="px-2 font-bold">ویترین محصول</legend>
      <p className="text-xs text-muted-foreground leading-6">
        ذخیرهٔ محصول، فهرست قدیمی نام‌های عمومی را پاک می‌کند. نام تأمین‌کننده را در
        اطلاعات عمومی محصول وارد نکنید. اتصال تأمین از بخش مدیریت تحویل انجام
        می‌شود.
      </p>
      <div className="space-y-2">
        <h4 className="font-bold">محصولات مشابه</h4>
        <p className="text-xs text-muted-foreground">
          حداکثر ۱۲ مورد به ترتیب انتخاب نمایش داده می‌شوند. اگر چیزی انتخاب
          نکنید این بخش مخفی می‌ماند.
        </p>
        <div className="flex flex-wrap gap-2">
          {ids.map((id) => {
            const p = candidates.find((x) => x.id === id)
            const title = p?.title_fa || p?.title || 'محصول حذف‌شده'
            return (
              <button
                key={id}
                type="button"
                aria-label={`حذف مشابه ${title}`}
                onClick={() => onIDs(ids.filter((x) => x !== id))}
                className="rounded-control bg-secondary border px-3 py-2 text-xs break-words"
              >
                {title} ×
              </button>
            )
          })}
        </div>
        <SearchInput
          value={query}
          onChange={setQuery}
          ariaLabel="جستجوی محصولات مشابه"
          placeholder="جستجوی نام محصول یا شناسه"
        />
        <div className="max-h-48 overflow-y-auto divide-y">
          {visible.map((p) => (
            <button
              type="button"
              disabled={ids.length >= 12}
              className="w-full py-3 px-2 text-start hover:bg-muted text-xs flex justify-between gap-2"
              key={p.id}
              onClick={() => onIDs([...ids, p.id])}
            >
              <span>
                {p.title_fa || p.title}{' '}
                {p.is_active === false ? '(غیرفعال)' : ''}
              </span>
              <span>افزودن +</span>
            </button>
          ))}
          {!visible.length && (
            <p className="text-xs py-2">محصول دیگری پیدا نشد.</p>
          )}
        </div>
      </div>
    </fieldset>
  )
}
