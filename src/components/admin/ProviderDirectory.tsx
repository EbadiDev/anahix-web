import { useState } from 'react'
import type { BotProviderSetting } from '../../types'
import { toPersianDigits } from '../../utils/formatters'
import { SearchInput } from '../vibefarsi/SearchInput'

type Guide = {
  id: string
  name: string
  note: string
  docs?: string
  endpoint?: string
}

function parseGuide(raw: string): Guide[] {
  const rows: unknown = JSON.parse(raw)
  if (!Array.isArray(rows) || !rows.length || rows.length > 100) throw Error()
  const ids = new Set<string>()
  for (const row of rows) {
    if (
      !row ||
      Object.keys(row).some(
        (key) => !['id', 'name', 'note', 'docs', 'endpoint'].includes(key),
      ) ||
      typeof row.id !== 'string' ||
      !/^[a-z0-9_-]{1,40}$/.test(row.id) ||
      ids.has(row.id) ||
      [row.name, row.note].some(
        (value) =>
          typeof value !== 'string' || !value.trim() || value.length > 500,
      )
    )
      throw Error()
    ids.add(row.id)
    for (const url of [row.docs, row.endpoint]) {
      if (url === undefined) continue
      if (typeof url !== 'string') throw Error()
      const u = new URL(url)
      if (
        u.protocol !== 'https:' ||
        u.username ||
        u.password ||
        u.search ||
        u.hash
      )
        throw Error()
    }
  }
  return rows
}

export function ProviderDirectory({ bots }: { bots: BotProviderSetting[] }) {
  const [rows, setRows] = useState<Guide[]>([])
  const [query, setQuery] = useState('')
  const [error, setError] = useState(false)
  const [pending, setPending] = useState(false)
  const visible = rows.filter(
    (row) =>
      `${row.name} ${row.id} ${row.note}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()) &&
      (!pending || !bots.some((bot) => bot.key === row.id)),
  )
  function clear() {
    setRows([])
    setQuery('')
    setPending(false)
    setError(false)
  }
  return (
    <section
      aria-label="راهنمای خصوصی تأمین"
      className="min-w-0 space-y-3 rounded-surface border bg-card p-4"
    >
      <h4 className="font-bold text-sm">راهنمای خصوصی تأمین</h4>
      <p className="text-xs leading-6 text-muted-foreground">
        فایل راهنمای JSON بدون کلید را انتخاب کنید. راهنما فقط تا خروج از این
        بخش در حافظه می‌ماند. افزودن راهنما رباتی را فعال نمی‌کند.
      </p>
      <div className="flex flex-wrap gap-3 items-center">
        <label className="inline-flex min-h-11 cursor-pointer items-center rounded-control bg-primary px-4 text-xs font-bold text-primary-foreground focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
          انتخاب فایل راهنما
          <input
            type="file"
            accept=".json,application/json"
            aria-label="انتخاب راهنمای تأمین"
            className="sr-only"
            onChange={async (e) => {
              const file = e.currentTarget.files?.[0]
              e.currentTarget.value = ''
              if (!file) return
              clear()
              try {
                if (file.size > 65536) throw Error()
                setRows(parseGuide(await file.text()))
              } catch {
                setError(true)
              }
            }}
          />
        </label>
        {rows.length > 0 && (
          <button
            className="rounded-control border px-3 min-h-11 text-xs"
            type="button"
            onClick={clear}
          >
            بستن راهنما
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="text-xs text-destructive">
          فایل معتبر نیست. راهنمای بدون کلید با حجم حداکثر ۶۴ کیلوبایت انتخاب
          کنید.
        </p>
      )}
      {rows.length > 0 && (
        <>
          <div className="flex flex-wrap gap-3 items-center text-xs">
            <SearchInput
              ariaLabel="جستجوی راهنمای تأمین"
              placeholder="نام یا شناسهٔ ربات"
              value={query}
              onChange={setQuery}
              className="w-full sm:max-w-xs"
            />
            <label className="inline-flex gap-2 items-center min-h-11">
              <input
                type="checkbox"
                checked={pending}
                onChange={(e) => setPending(e.target.checked)}
              />
              فقط خارج از فهرست سرور
            </label>
            <span role="status">{toPersianDigits(visible.length)} مورد</span>
          </div>
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {visible.map((row) => {
              const bot = bots.find((item) => item.key === row.id)
              const mismatch =
                bot &&
                row.endpoint &&
                bot.base_url?.replace(/\/+$/, '') !== row.endpoint
              return (
                <li
                  key={row.id}
                  className="min-w-0 rounded-control border bg-secondary/40 p-3 text-xs leading-6 space-y-2 [overflow-wrap:anywhere]"
                >
                  <div className="flex flex-wrap gap-2 justify-between items-center">
                    <bdi dir="ltr" className="font-bold text-sm">
                      {row.name}
                    </bdi>
                    <span className="rounded-control border bg-card px-2">
                      {!bot
                        ? 'در فهرست دریافتی نیست'
                        : !bot.has_api_key
                          ? 'بدون کلید'
                          : bot.enabled
                            ? 'فعال در تنظیمات'
                            : 'غیرفعال در تنظیمات'}
                    </span>
                  </div>
                  <p>{row.note}</p>
                  {mismatch && (
                    <p className="font-semibold text-destructive">
                      آدرس تنظیم‌شده با راهنما متفاوت است. پیش از استفاده بررسی
                      کنید.
                    </p>
                  )}
                  {row.endpoint && (
                    <bdi dir="ltr" className="block text-muted-foreground">
                      {row.endpoint}
                    </bdi>
                  )}
                  <div className="flex flex-wrap gap-4">
                    {bot && (
                      <a
                        className="underline text-primary"
                        href={`#provider-${row.id}`}
                      >
                        تنظیمات ربات
                      </a>
                    )}
                    {row.docs && (
                      <a
                        className="underline text-primary"
                        href={row.docs}
                        rel="noopener noreferrer"
                        target="_blank"
                      >
                        راهنمای رسمی
                      </a>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </section>
  )
}
