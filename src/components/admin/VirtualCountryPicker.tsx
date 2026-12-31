import { ChevronDown, Globe, Loader2, RefreshCw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { getAdminVirtualCountries } from '../../services/virtualServiceSelection'
import type { VirtualNumberCountry, VirtualNumberService } from '../../types'
import {
  formatToman,
  toEnDigits,
  toPersianDigits,
} from '../../utils/formatters'
import { useLocalPage } from '../vibefarsi/Pager'
import { SearchInput } from '../vibefarsi/SearchInput'
import { ToggleSwitch } from '../vibefarsi/ToggleSwitch'
import { CountryFlag, localizeCountry } from '../virtual/CountryFlag'

import { PricePreview } from './PricePreview'
type Rule = Record<string, string[]>
type Props = {
  pricing: {
    rate: number
    base: number
    margin?: number
    change: (value?: number) => void
  }
  service: VirtualNumberService
  rule: Rule | undefined
  onChange: (rule: Rule | undefined) => void
  disabled?: boolean
}

const button =
  'min-h-10 rounded-control border border-border bg-card px-3 font-bold hover:bg-muted disabled:opacity-50'
const number = new Intl.NumberFormat('fa-IR')
function normalized(value: string) {
  return toEnDigits(value)
    .toLowerCase()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[\s_\u200c-]/g, '')
}
function price(value?: number) {
  return value && value > 0 ? `${formatToman(value)} تومان` : 'بدون قیمت'
}

export function VirtualCountryPicker({
  service,
  pricing,
  rule,
  onChange,
  disabled,
}: Props) {
  const [revision, setRevision] = useState(0)
  const [catalog, setCatalog] = useState<VirtualNumberCountry[]>()
  const [failed, setFailed] = useState(false)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('name')
  const [expanded, setExpanded] = useState('')
  const pages = useLocalPage(query, filter, sort)
  useEffect(() => {
    let current = true
    setFailed(false)
    setCatalog(undefined)
    getAdminVirtualCountries(service.slug)
      .then((data) => {
        if (current) setCatalog(data.map(localizeCountry))
      })
      .catch(() => {
        if (current) setFailed(true)
      })
    return () => {
      current = false
    }
  }, [service.slug, revision])

  const countries = new Map(
    catalog?.map((country) => [country.country, country]),
  )
  const selected = Object.keys(rule ?? {})
  // Retain saved country and operator IDs when the live catalog temporarily omits them.
  const keys = [...new Set([...countries.keys(), ...selected])]
  const q = normalized(query)
  const isSelected = (key: string) =>
    rule === undefined || Object.hasOwn(rule, key)
  const name = (key: string) => countries.get(key)?.country_name_fa || key
  const stock = (key: string) => countries.get(key)?.total_stock ?? 0
  const cost = (key: string) =>
    countries.get(key)?.cheapest_price_toman || Number.POSITIVE_INFINITY
  const matches = keys
    .filter((key) => {
      if (filter === 'selected' && !isSelected(key)) return false
      if (filter === 'stock' && stock(key) <= 0) return false
      if (filter === 'limited' && (!isSelected(key) || !rule?.[key]?.length))
        return false
      const row = countries.get(key)
      return (
        !q ||
        [key, name(key), row?.country_code].some(
          (value) => value && normalized(value).includes(q),
        )
      )
    })
    .sort((a, b) => {
      const diff =
        sort === 'price'
          ? cost(a) - cost(b)
          : sort === 'stock'
            ? stock(b) - stock(a)
            : 0
      return diff || name(a).localeCompare(name(b), 'fa')
    })

  function update(slugs: string[], checked: boolean) {
    const next = { ...rule }
    for (const slug of slugs) {
      if (checked) {
        if (!Object.hasOwn(next, slug)) next[slug] = []
      } else delete next[slug]
    }
    onChange(next)
  }
  function changeOperator(
    key: string,
    operator: string,
    available: string[],
    checked: boolean,
  ) {
    const allowed = new Set(rule?.[key]?.length ? rule[key] : available)
    if (checked) allowed.add(operator)
    else allowed.delete(operator)
    // An empty operator array means unrestricted, so remove the country on last deselection.
    if (!allowed.size) update([key], false)
    else onChange({ ...rule, [key]: [...allowed] })
  }
  const loading = !catalog && !failed
  const all = rule === undefined
  return (
    <fieldset
      disabled={disabled}
      className="min-w-0 space-y-3 text-xs leading-6 text-foreground [overflow-wrap:anywhere]"
    >
      <legend className="sr-only">
        کشورها و اپراتورهای {service.name_fa || service.slug}
      </legend>
      <PricePreview countries={catalog ?? []} {...pricing} />
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold">نمایش همه کشورها</p>
          <p className="text-muted-foreground">
            {all
              ? 'کشورها و اپراتورهای جدید هم نمایش داده می‌شوند. برای انتخاب دستی این گزینه را خاموش کنید.'
              : 'روشن کردن این گزینه محدودیت‌های کشور و اپراتور این سرویس را حذف می‌کند.'}
          </p>
        </div>
        <ToggleSwitch
          checked={all}
          onChange={(checked) => {
            setFilter('all')
            setExpanded('')
            onChange(checked ? undefined : {})
          }}
          ariaLabel="نمایش همه کشورها"
        />
      </div>
      {!all && (
        <p
          role="status"
          className={
            selected.length
              ? 'font-bold text-primary'
              : 'font-bold text-amber-800 dark:text-amber-300'
          }
        >
          {selected.length
            ? `${number.format(selected.length)} کشور انتخاب شده`
            : 'هنوز کشوری انتخاب نشده است. با ذخیره، فروش این سرویس متوقف می‌شود.'}
        </p>
      )}
      {loading ? (
        <p role="status" className="flex items-center gap-2">
          <Loader2 className="size-4 animate-spin" /> دریافت کشورها…
        </p>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            {failed || !catalog?.length ? (
              <span role="alert" className="text-muted-foreground">
                {failed ? 'دریافت کشورها ناموفق بود.' : 'کشوری دریافت نشد.'}{' '}
                تنظیمات قبلی حفظ شده‌اند.
              </span>
            ) : (
              <span className="text-muted-foreground">
                موجودی و کمترین قیمت پیش از محدودسازی اپراتورها
              </span>
            )}
            <button
              type="button"
              className={`${button} inline-flex items-center gap-2`}
              onClick={() => setRevision((n) => n + 1)}
            >
              <RefreshCw className="size-3.5" />
              تازه‌سازی کشورها
            </button>
          </div>
          {keys.length > 0 && (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <SearchInput
                  value={query}
                  onChange={setQuery}
                  placeholder="نام فارسی، انگلیسی یا کد کشور"
                  ariaLabel="جستجوی کشور"
                  debounceMs={300}
                  className="min-w-0 flex-1 basis-56"
                />
                <select
                  aria-label="فیلتر کشورها"
                  className={`${button} min-w-0 grow`}
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  <option value="all">همه کشورها</option>
                  <option value="stock">فقط موجود</option>
                  {!all && <option value="selected">انتخاب‌شده‌ها</option>}
                  {!all && <option value="limited">اپراتور محدود</option>}
                </select>
                <select
                  aria-label="ترتیب کشورها"
                  className={`${button} min-w-0 grow`}
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                >
                  <option value="name">نام کشور</option>
                  <option value="price">کمترین قیمت</option>
                  <option value="stock">بیشترین موجودی</option>
                </select>
              </div>
              {!all && matches.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    className={button}
                    disabled={matches.every(isSelected)}
                    onClick={() => update(matches, true)}
                  >
                    انتخاب {toPersianDigits(matches.length)} نتیجه
                  </button>
                  <button
                    type="button"
                    className={button}
                    disabled={!matches.some(isSelected)}
                    onClick={() => update(matches, false)}
                  >
                    لغو انتخاب نتایج
                  </button>
                </div>
              )}
              {!matches.length ? (
                <div className="rounded-control border bg-muted/40 p-4 text-center">
                  <Globe className="mx-auto size-6 text-muted-foreground" />
                  <p className="py-2">کشوری با این فیلترها پیدا نشد.</p>
                  <button
                    type="button"
                    className={button}
                    onClick={() => {
                      setQuery('')
                      setFilter('all')
                    }}
                  >
                    پاک کردن فیلترها
                  </button>
                </div>
              ) : (
                <div className="divide-y rounded-control border bg-card">
                  {pages.rows(matches).map((key) => {
                    const row = countries.get(key)
                    const checked = isSelected(key)
                    const operators = new Map(
                      row?.operators
                        ?.filter(
                          (op) =>
                            op.operator && op.operator.toLowerCase() !== 'any',
                        )
                        .map((op) => [op.operator, op]),
                    )
                    const selectedOps = checked && rule ? rule[key] : []
                    const operatorKeys = [
                      ...new Set([...operators.keys(), ...selectedOps]),
                    ]
                    const open = expanded === key
                    return (
                      <div key={key} className="p-3 space-y-2">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <div className="flex min-w-0 flex-1 basis-36 items-center gap-2">
                            <CountryFlag
                              country={key}
                              countryCode={row?.country_code}
                              flagUrl={row?.flag_url}
                              countryFlag={row?.country_flag}
                            />
                            <div className="min-w-0">
                              <bdi className="font-bold text-sm">
                                {name(key)}
                              </bdi>
                              {name(key) !== key && (
                                <bdi
                                  className="block text-muted-foreground text-right"
                                  dir="ltr"
                                >
                                  {key}
                                </bdi>
                              )}
                            </div>
                          </div>
                          {!all && (
                            <ToggleSwitch
                              ariaLabel={`نمایش کشور ${key}`}
                              checked={checked}
                              onChange={(enabled) => update([key], enabled)}
                            />
                          )}
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-x-3">
                          <span className="text-muted-foreground">
                            {row
                              ? `${number.format(row.total_stock)} شماره · ${price(row.cheapest_price_toman)}`
                              : 'در فهرست فعلی نیست'}
                          </span>
                          {operatorKeys.length > 0 && (
                            <button
                              type="button"
                              className="inline-flex items-center gap-1 min-h-10 font-bold text-primary"
                              aria-expanded={open}
                              aria-label={`اپراتورهای ${key}`}
                              onClick={() => setExpanded(open ? '' : key)}
                            >
                              {selectedOps.length
                                ? `${number.format(selectedOps.length)} از `
                                : ''}
                              {number.format(operatorKeys.length)} اپراتور
                              <ChevronDown
                                className={`size-4 ${open ? 'rotate-180' : ''}`}
                              />
                            </button>
                          )}
                        </div>
                        {open && (
                          <div className="rounded-control border bg-muted/30 p-2">
                            {!all && checked && (
                              <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
                                <p className="text-muted-foreground">
                                  {selectedOps.length
                                    ? 'فقط اپراتورهای انتخابی مجازند.'
                                    : 'همه اپراتورها، از جمله موارد جدید، مجازند.'}{' '}
                                  با لغو آخرین اپراتور، کشور هم حذف می‌شود.
                                </p>
                                {selectedOps.length > 0 && (
                                  <button
                                    type="button"
                                    className={button}
                                    onClick={() =>
                                      onChange({ ...rule, [key]: [] })
                                    }
                                  >
                                    همه اپراتورها
                                  </button>
                                )}
                              </div>
                            )}
                            {!checked && (
                              <p className="pb-2 text-muted-foreground">
                                یک اپراتور را انتخاب کنید یا کشور را برای تمام
                                اپراتورها فعال کنید.
                              </p>
                            )}
                            {operatorKeys.map((id) => {
                              const op = operators.get(id)
                              const enabled =
                                checked &&
                                (!selectedOps.length ||
                                  selectedOps.includes(id))
                              return (
                                <div
                                  key={id}
                                  className="flex items-center justify-between gap-2 border-t py-2"
                                >
                                  <div className="flex flex-wrap items-baseline gap-x-2">
                                    <bdi className="font-bold" dir="ltr">
                                      {id}
                                    </bdi>
                                    <span className="text-muted-foreground">
                                      {op
                                        ? `${number.format(op.count)} شماره · خرید $${op.cost_usd} · موفقیت ${op.rate > 0 ? number.format(op.rate) + '٪' : 'نامشخص'} · ${price(op.price_toman)}`
                                        : 'در فهرست فعلی نیست'}
                                    </span>
                                  </div>
                                  {!all && (
                                    <ToggleSwitch
                                      size="sm"
                                      ariaLabel={`${key} · ${id}`}
                                      checked={enabled}
                                      onChange={(v) =>
                                        checked
                                          ? changeOperator(
                                              key,
                                              id,
                                              operatorKeys,
                                              v,
                                            )
                                          : onChange({ ...rule, [key]: [id] })
                                      }
                                    />
                                  )}
                                </div>
                              )
                            })}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
              {pages.controls(matches.length)}
            </>
          )}
        </>
      )}
    </fieldset>
  )
}
