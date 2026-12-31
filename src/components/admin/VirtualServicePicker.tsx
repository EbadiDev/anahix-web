import { Loader2, RefreshCw } from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  type ServiceCatalog,
  type ServiceSelection,
  virtualServiceSelection,
} from '../../services/virtualServiceSelection'
import { toPersianDigits } from '../../utils/formatters'
import { ConfirmModal } from '../vibefarsi/ConfirmModal'
import { useNotification } from '../vibefarsi/NotificationContext'
import { useLocalPage } from '../vibefarsi/Pager'
import { SearchInput } from '../vibefarsi/SearchInput'
import { ToggleSwitch } from '../vibefarsi/ToggleSwitch'

const button =
  'min-h-10 rounded-control border border-border bg-card px-3 font-bold hover:bg-muted disabled:opacity-50'

export function VirtualServicePicker() {
  const [retry, setRetry] = useState(0)
  const [catalog, setCatalog] = useState<ServiceCatalog>()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let active = true
    virtualServiceSelection()
      .then((data) => {
        if (active) setCatalog(data)
      })
      .catch(() => {
        if (active) setFailed(true)
      })
    return () => {
      active = false
    }
  }, [retry])

  function reload() {
    setCatalog(undefined)
    setFailed(false)
    setRetry((value) => value + 1)
  }
  return (
    <section
      aria-label="سرویس‌های قابل نمایش"
      className="space-y-4 rounded-surface border border-border/80 bg-card p-4 text-xs text-foreground shadow-surface sm:p-6"
    >
      <h3 className="font-black text-sm">سرویس‌های قابل نمایش در فروشگاه</h3>
      {catalog ? (
        <SelectionForm catalog={catalog} reload={reload} />
      ) : failed ? (
        <div role="alert" className="flex flex-wrap items-center gap-3">
          دریافت تنظیمات سرویس‌ها ناموفق بود.
          <button type="button" className={button} onClick={reload}>
            تلاش دوباره
          </button>
        </div>
      ) : (
        <p role="status" className="flex gap-2">
          <Loader2 className="size-4 animate-spin" />
          در حال دریافت سرویس‌ها…
        </p>
      )}
    </section>
  )
}

function SelectionForm({
  catalog,
  reload,
}: {
  catalog: ServiceCatalog
  reload: () => void
}) {
  const { success, error } = useNotification()
  const [saved, setSaved] = useState<ServiceSelection>(catalog)
  const [all, setAll] = useState(saved.show_all)
  const [selected, setSelected] = useState(() => new Set(saved.selected))
  const [query, setQuery] = useState('')
  const [onlySelected, setOnlySelected] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [saving, setSaving] = useState(false)
  const pages = useLocalPage(query, String(onlySelected))
  const changed =
    saved.show_all !== all ||
    saved.selected.length !== selected.size ||
    saved.selected.some((slug) => !selected.has(slug))
  const services = new Map(catalog.services.map((item) => [item.slug, item]))
  const slugs = [...new Set([...services.keys(), ...saved.selected])]
  const matches = slugs.filter((slug) => {
    if (onlySelected && !selected.has(slug)) return false
    const item = services.get(slug)
    return [slug, item?.name, item?.name_fa].some((name) =>
      name?.toLowerCase().includes(query.trim().toLowerCase()),
    )
  })

  function update(slugs: string[], checked: boolean) {
    const next = new Set(selected)
    for (const slug of slugs) {
      if (checked) next.add(slug)
      else next.delete(slug)
    }
    setSelected(next)
  }
  function reset(value: ServiceSelection) {
    setSelected(new Set(value.selected))
    setAll(value.show_all)
  }
  async function save() {
    setSaving(true)
    try {
      const result = await virtualServiceSelection({
        show_all: all,
        selected: [...selected],
      })
      setSaved(result)
      reset(result)
      success('شماره‌های مجازی', 'تنظیمات نمایش سرویس‌ها ذخیره شد.')
    } catch (err) {
      error(
        'ذخیره سرویس‌ها انجام نشد',
        err instanceof Error ? err.message : 'دوباره تلاش کنید.',
      )
    } finally {
      setSaving(false)
      setConfirm(false)
    }
  }
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-1 leading-6">
          <p className="font-bold">نمایش همه سرویس‌ها</p>
          <p className="text-muted-foreground">
            {all
              ? 'سرویس‌های جدید هم خودکار نمایش داده می‌شوند. برای انتخاب دستی این گزینه را خاموش کنید.'
              : 'فقط سرویس‌های انتخاب‌شده قابل خرید خواهند بود. سفارش‌های قبلی تغییری نمی‌کنند.'}
          </p>
        </div>
        <ToggleSwitch
          ariaLabel="نمایش همه سرویس‌ها"
          checked={all}
          onChange={setAll}
          disabled={saving}
        />
      </div>
      {!catalog.services.length && (
        <p role="status" className="text-amber-700 dark:text-amber-400">
          فهرست زنده در دسترس نیست. انتخاب‌های قبلی حفظ شده‌اند.
        </p>
      )}
      {!all && (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <SearchInput
              className="min-w-0 flex-1 basis-56"
              value={query}
              onChange={setQuery}
              ariaLabel="جستجوی سرویس شماره مجازی"
              placeholder="نام یا شناسه سرویس"
              debounceMs={300}
            />
            <span className="flex items-center gap-2">
              فقط انتخاب‌شده‌ها
              <ToggleSwitch
                ariaLabel="فقط انتخاب‌شده‌ها"
                size="sm"
                checked={onlySelected}
                onChange={setOnlySelected}
              />
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={saving || !matches.length || onlySelected}
              className={button}
              onClick={() => update(matches, true)}
            >
              {query.trim() ? 'انتخاب همه نتایج' : 'انتخاب همه موارد فعلی'}
            </button>
            <button
              type="button"
              disabled={saving || !matches.length}
              className={button}
              onClick={() => update(matches, false)}
            >
              {query.trim() ? 'لغو انتخاب نتایج' : 'لغو همه انتخاب‌ها'}
            </button>
            <span aria-live="polite" className="font-bold text-primary">
              {toPersianDigits(selected.size)} انتخاب
            </span>
          </div>
          <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {pages.rows(matches).map((slug) => {
              const item = services.get(slug)
              return (
                <li
                  key={slug}
                  className="flex min-w-0 items-center justify-between gap-3 rounded-control border border-border px-3 py-2"
                >
                  <div className="min-w-0">
                    <p dir="auto" className="truncate font-bold text-start">
                      {item?.name_fa || item?.name || slug}
                    </p>
                    <p className="break-all text-muted-foreground">
                      <bdi>{slug}</bdi>
                      {!item
                        ? ' · خارج از فهرست فعلی'
                        : !item.total_qty
                          ? ' · ناموجود'
                          : ''}
                    </p>
                  </div>
                  <ToggleSwitch
                    size="sm"
                    ariaLabel={`نمایش ${slug}`}
                    checked={selected.has(slug)}
                    disabled={saving}
                    onChange={(checked) => update([slug], checked)}
                  />
                </li>
              )
            })}
          </ul>
          {!matches.length && (
            <p className="text-muted-foreground">سرویسی برای نمایش نیست.</p>
          )}
          {pages.controls(matches.length)}
          {!selected.size && (
            <p role="status" className="text-amber-700 dark:text-amber-400">
              با این تنظیم هیچ سرویسی در فروشگاه نمایش داده نمی‌شود.
            </p>
          )}
        </>
      )}
      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-3">
        {changed ? (
          <button
            type="button"
            className={button}
            disabled={saving}
            onClick={() => reset(saved)}
          >
            لغو تغییرات
          </button>
        ) : (
          <button
            type="button"
            className={`${button} flex items-center gap-2`}
            disabled={saving}
            onClick={reload}
          >
            <RefreshCw className="size-4" />
            تازه‌سازی فهرست
          </button>
        )}
        <button
          type="button"
          className="min-h-10 px-4 rounded-control font-bold bg-primary text-primary-foreground disabled:opacity-50"
          disabled={saving || !changed}
          onClick={() => (!all && !selected.size ? setConfirm(true) : save())}
        >
          {saving ? 'در حال ذخیره…' : 'ذخیره نمایش سرویس‌ها'}
        </button>
      </div>
      <ConfirmModal
        isOpen={confirm}
        title="همه سرویس‌ها مخفی شوند؟"
        description="تا انتخاب دوباره سرویس‌ها، خرید شماره جدید ممکن نیست."
        confirmText="مخفی کردن همه"
        variant="warning"
        onClose={() => setConfirm(false)}
        onConfirm={save}
        loading={saving}
      />
    </>
  )
}
