import {
  ArrowRight,
  ChevronLeft,
  Globe,
  Loader2,
  RefreshCw,
  SlidersHorizontal,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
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
import { ServiceBrandIcon } from '../virtual/ServiceBrandIcon'
import { VirtualCountryPicker } from './VirtualCountryPicker'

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
      <h3 className="font-black text-base">
        مدیریت سرویس‌ها، کشورها و اپراتورها
      </h3>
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
  const [margins, setMargins] = useState(saved.margins ?? {})
  const [rules, setRules] = useState(saved.rules ?? {})
  const [editing, setEditing] = useState('')
  const [filter, setFilter] = useState('any')
  const [order, setOrder] = useState('default')
  const heading = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState('')
  const [onlySelected, setOnlySelected] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [saving, setSaving] = useState(false)
  const pages = useLocalPage(query, String(onlySelected), filter, order)
  const changed =
    JSON.stringify(saved.margins ?? {}) !== JSON.stringify(margins) ||
    JSON.stringify(saved.rules ?? {}) !== JSON.stringify(rules) ||
    saved.show_all !== all ||
    saved.selected.length !== selected.size ||
    saved.selected.some((slug) => !selected.has(slug))
  const services = new Map(catalog.services.map((item) => [item.slug, item]))
  const slugs = [
    ...new Set([...services.keys(), ...saved.selected, ...Object.keys(rules)]),
  ]
  const enabled = (slug: string) => all || selected.has(slug)
  const ruleOf = (slug: string) =>
    Object.hasOwn(rules, slug) ? rules[slug] : undefined
  const restricted = (slug: string) => ruleOf(slug) !== undefined
  const visibleCount = slugs.filter(
    (slug) =>
      enabled(slug) &&
      (!restricted(slug) || Object.keys(rules[slug]).length > 0),
  ).length
  const item = services.get(editing)
  const searchKey = (text: string) =>
    text
      .toLowerCase()
      .replaceAll('ي', 'ی')
      .replaceAll('ك', 'ک')
      .replace(/[\s_‌-]/g, '')
  const term = searchKey(query)
  const matches = slugs.filter((slug) => {
    const service = services.get(slug)
    if (onlySelected && !enabled(slug)) return false
    if (filter === 'popular' && !service?.is_popular) return false
    if (filter === 'available' && !(Number(service?.total_qty) > 0))
      return false
    if (filter === 'limited' && !restricted(slug)) return false
    if (
      filter === 'hidden' &&
      enabled(slug) &&
      (!restricted(slug) || Object.keys(rules[slug]).length > 0)
    )
      return false
    return [slug, service?.name, service?.name_fa].some(
      (name) => name && searchKey(name).includes(term),
    )
  })
  if (order === 'name')
    matches.sort((a, b) =>
      (services.get(a)?.name_fa || a).localeCompare(
        services.get(b)?.name_fa || b,
        'fa',
      ),
    )
  if (order === 'stock')
    matches.sort(
      (a, b) =>
        (services.get(b)?.total_qty ?? 0) - (services.get(a)?.total_qty ?? 0),
    )
  function navigate(slug: string) {
    setEditing(slug)
    requestAnimationFrame(() => heading.current?.focus())
  }
  function setRule(slug: string, rule: Record<string, string[]> | undefined) {
    setRules((current) => {
      const next = { ...current }
      if (rule === undefined) delete next[slug]
      else next[slug] = rule
      return next
    })
  }
  useEffect(() => {
    if (!changed) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [changed])
  function update(keys: string[], checked: boolean) {
    const next = new Set(all ? slugs : selected)
    if (all) setAll(false)
    for (const slug of keys) {
      if (checked) next.add(slug)
      else next.delete(slug)
    }
    setSelected(next)
  }
  function reset(value: ServiceSelection) {
    setSelected(new Set(value.selected))
    setAll(value.show_all)
    setMargins(value.margins ?? {})
    setRules(value.rules ?? {})
  }
  async function save() {
    setSaving(true)
    try {
      const result = await virtualServiceSelection({
        show_all: all,
        selected: [...selected],
        margins,
        rules,
      })
      setSaved(result)
      reset(result)
      success('شماره‌های مجازی', 'قیمت و نمایش سرویس‌ها ذخیره شد.')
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
      <div ref={heading} tabIndex={-1} className="scroll-mt-24 outline-none">
        {item ? (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => navigate('')}
              className={`${button} inline-flex items-center gap-2`}
            >
              <ArrowRight className="size-4" />
              بازگشت به سرویس‌ها
            </button>
            <div className="flex flex-wrap items-center gap-3 rounded-surface border bg-muted/40 p-3">
              <ServiceBrandIcon
                slug={item.slug}
                iconUrl={item.icon}
                size={26}
                className="size-11"
              />
              <div className="flex-1 min-w-0">
                <h4 className="text-base font-black break-words">
                  <bdi>{item.name_fa || item.name}</bdi>
                </h4>
                <bdi className="text-muted-foreground">{item.slug}</bdi>
              </div>
              {
                <ToggleSwitch
                  ariaLabel={`نمایش ${editing}`}
                  checked={enabled(editing)}
                  disabled={saving}
                  onChange={(v) => update([editing], v)}
                />
              }
            </div>
            {!enabled(editing) && (
              <p role="status" className="text-amber-800 dark:text-amber-300">
                این سرویس خاموش است. برای نمایش در فروشگاه، کلید کنار نام سرویس
                را روشن کنید.
              </p>
            )}
            <fieldset className="min-w-0" disabled={saving}>
              <VirtualCountryPicker
                key={editing}
                service={item}
                pricing={{
                  rate: catalog.usd_rate,
                  base: catalog.default_margin,
                  margin: margins[editing],
                  change: (value) => {
                    const next = { ...margins }
                    if (value === undefined) delete next[editing]
                    else next[editing] = value
                    setMargins(next)
                  },
                }}
                rule={ruleOf(editing)}
                onChange={(rule) => setRule(editing, rule)}
              />
            </fieldset>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-surface border bg-muted/40 p-4 flex items-center justify-between gap-3">
              <div className="space-y-1 leading-6">
                <p className="font-bold text-sm">نمایش همه سرویس‌ها</p>
                <p className="text-muted-foreground">
                  {all
                    ? 'سرویس‌های جدید هم نمایش داده می‌شوند. با خاموش کردن یک سرویس، انتخاب فهرست دستی می‌شود.'
                    : 'فقط سرویس‌های انتخاب‌شده نمایش داده می‌شوند. سفارش‌های قبلی تغییری نمی‌کنند.'}{' '}
                  محدودیت کشورها در هر دو حالت اعمال می‌شود.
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
            <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
              <SearchInput
                value={query}
                onChange={setQuery}
                ariaLabel="جستجوی سرویس شماره مجازی"
                placeholder="جستجوی نام فارسی، انگلیسی یا شناسه"
                debounceMs={300}
              />
              <select
                className={button}
                aria-label="فیلتر سرویس‌ها"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="any">همه سرویس‌ها</option>
                <option value="popular">محبوب‌ها</option>
                <option value="available">دارای موجودی</option>
                <option value="limited">با تنظیمات کشور</option>
                <option value="hidden">مخفی‌شده‌ها</option>
              </select>
              <select
                className={button}
                aria-label="ترتیب سرویس‌ها"
                value={order}
                onChange={(e) => setOrder(e.target.value)}
              >
                <option value="default">ترتیب پیش‌فرض</option>
                <option value="name">به ترتیب نام</option>
                <option value="stock">بیشترین موجودی</option>
              </select>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-muted-foreground me-auto">
                {toPersianDigits(matches.length)} نتیجه
              </span>
              {!all && (
                <>
                  <span className="flex items-center gap-2">
                    فقط انتخاب‌شده‌ها
                    <ToggleSwitch
                      ariaLabel="فقط انتخاب‌شده‌ها"
                      size="sm"
                      checked={onlySelected}
                      onChange={setOnlySelected}
                    />
                  </span>
                  <button
                    type="button"
                    disabled={saving || !matches.length || onlySelected}
                    className={button}
                    onClick={() => update(matches, true)}
                  >
                    {term || filter !== 'any'
                      ? 'انتخاب همه نتایج'
                      : 'انتخاب همه موارد فعلی'}
                  </button>
                  <button
                    type="button"
                    disabled={saving || !matches.length}
                    className={button}
                    onClick={() => update(matches, false)}
                  >
                    {term || filter !== 'any'
                      ? 'لغو انتخاب نتایج'
                      : 'لغو همه انتخاب‌ها'}
                  </button>
                </>
              )}
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {pages.rows(matches).map((slug) => {
                const service = services.get(slug)
                const rule = ruleOf(slug)
                const count = rule ? Object.keys(rule).length : null
                const active = enabled(slug) && count !== 0
                return (
                  <li
                    key={slug}
                    className={`min-w-0 rounded-surface border p-3 space-y-3 ${!all && active ? 'bg-primary/5 border-primary/40' : 'bg-card border-border'}`}
                  >
                    <div className="flex items-center gap-2">
                      <ServiceBrandIcon
                        slug={slug}
                        iconUrl={service?.icon}
                        size={22}
                        className="size-10 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <h4 className="font-bold text-sm [overflow-wrap:anywhere]">
                          <bdi>{service?.name_fa || service?.name || slug}</bdi>
                        </h4>
                        <bdi className="text-muted-foreground break-all">
                          {slug}
                        </bdi>
                      </div>
                      {
                        <ToggleSwitch
                          ariaLabel={`نمایش ${slug}`}
                          checked={enabled(slug)}
                          disabled={saving}
                          onChange={(v) => update([slug], v)}
                        />
                      }
                    </div>
                    <p className="text-muted-foreground">
                      {!service
                        ? 'خارج از فهرست فعلی'
                        : !active
                          ? 'مخفی در فروشگاه'
                          : service.total_qty > 0
                            ? `موجودی کل منبع · ${service.total_qty.toLocaleString('fa-IR')}`
                            : service.total_qty === 0
                              ? 'ناموجود'
                              : 'استعلام موجودی'}
                    </p>
                    <button
                      type="button"
                      disabled={!service || saving}
                      aria-label={`کشورها و اپراتورهای ${slug}`}
                      className="flex w-full min-h-10 gap-2 items-center border-t pt-2 text-primary font-bold hover:underline disabled:opacity-50"
                      onClick={() => navigate(slug)}
                    >
                      {rule ? (
                        <SlidersHorizontal className="size-4" />
                      ) : (
                        <Globe className="size-4" />
                      )}
                      {count === null
                        ? 'همه کشورها'
                        : count === 0
                          ? 'بدون کشور'
                          : `${toPersianDigits(count)} کشور منتخب`}
                      <span className="ms-auto">
                        قیمت و تنظیمات{' '}
                        {margins[slug] !== undefined
                          ? toPersianDigits(margins[slug]) + '٪'
                          : ''}
                      </span>
                      <ChevronLeft className="size-4" />
                    </button>
                  </li>
                )
              })}
            </ul>
            {!matches.length && (
              <p className="py-6 text-center text-muted-foreground">
                سرویسی با این فیلتر پیدا نشد.
              </p>
            )}
            {pages.controls(matches.length)}
          </div>
        )}
      </div>
      <div className="sticky bottom-2 z-10 flex flex-wrap gap-2 items-center bg-card border rounded-surface p-3 shadow-surface">
        <p role="status" className="me-auto leading-6 font-bold">
          {catalog.services.length > 0 &&
            `${toPersianDigits(visibleCount)} سرویس مجاز · `}
          {changed ? 'تغییرات ذخیره نشده' : 'تنظیمات ذخیره‌شده'}
        </p>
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
          onClick={() => (!visibleCount ? setConfirm(true) : save())}
        >
          {saving ? 'در حال ذخیره…' : 'ذخیره قیمت و نمایش سرویس‌ها'}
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
