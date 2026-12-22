import {
  Bell,
  CheckCheck,
  ChevronDown,
  Megaphone,
  RefreshCw,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { changeSeen, inInbox, readEvent, seenIds } from '../../lib/inbox'
import { apiService } from '../../services/api'
import type { CustomerNotificationItem, SystemAnnouncement } from '../../types'
import { MarkdownRenderer } from '../content/MarkdownRenderer'
import { EditorialImage } from '../EditorialImage'
import { LoadingState } from '../vibefarsi/LoadingState'
import { useNotification } from '../vibefarsi/NotificationContext'
import { SearchInput } from '../vibefarsi/SearchInput'

const topics: Record<string, string> = {
  order: 'سفارش',
  ticket: 'پشتیبانی',
  security: 'امنیت',
  loyalty: 'باشگاه مشتریان',
  wallet: 'کیف پول',
  promotion: 'پیشنهادها',
  system: 'سامانه',
}
const tabs = {
  all: 'همه',
  unread: 'خوانده‌نشده',
  personal: 'پیام‌های من',
  system: 'اطلاعیه‌ها',
}
type Filter = keyof typeof tabs
const keys = Object.keys(tabs) as Filter[]
function normalize(s: string) {
  return s
    .trim()
    .toLowerCase()
    .replaceAll('ي', 'ی')
    .replaceAll('ك', 'ک')
    .replaceAll('‌', ' ')
}
export function ProfileNotificationsTab() {
  const { error } = useNotification()
  const [personal, setPersonal] = useState<CustomerNotificationItem[]>([])
  const [publicItems, setPublic] = useState<SystemAnnouncement[]>([])
  const [seen, setSeen] = useState(seenIds)
  const [filter, setFilter] = useState<Filter>('all')
  const [keyword, setKeyword] = useState('')
  const [topic, setTopic] = useState('')
  const [limit, setLimit] = useState(8)
  const [loading, setLoading] = useState(true)
  const [issue, setIssue] = useState('')
  const [busy, setBusy] = useState(false)
  const request = useRef(0)
  const load = useCallback(async () => {
    const id = ++request.current
    setLoading(true)
    const [mine, news] = await Promise.allSettled([
      apiService.getInAppNotifications(),
      apiService.getAnnouncements(),
    ])
    if (id !== request.current) return
    const failed = []
    if (mine.status === 'fulfilled') setPersonal(mine.value.items ?? [])
    else failed.push('پیام‌های حساب')
    if (news.status === 'fulfilled') setPublic(news.value.filter(inInbox))
    else failed.push('اطلاعیه‌ها')
    setIssue(failed.join(' و '))
    setSeen(seenIds())
    setLoading(false)
  }, [])
  useEffect(() => {
    load()
    window.addEventListener(readEvent, load)
    return () => {
      request.current++
      window.removeEventListener(readEvent, load)
    }
  }, [load])
  const items = [
    ...personal.map((n) => ({
      ...n,
      key: `p${n.id}`,
      body: n.message,
      read: n.is_read,
      public: false,
      image: '',
      label: topics[n.type] || 'پیام حساب',
    })),
    ...publicItems.map((n) => ({
      ...n,
      key: `a${n.id}`,
      body: n.content,
      read: seen.has(String(n.id)),
      public: true,
      image: n.image_url,
      link: '',
      type: '',
      label:
        n.severity === 'warning'
          ? 'هشدار'
          : n.severity === 'discount'
            ? 'تخفیف'
            : 'اطلاعیه',
    })),
  ].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
  const counts = {
    all: items.length,
    personal: personal.length,
    system: publicItems.length,
    unread: items.filter((i) => !i.read).length,
  }
  const results = items.filter(
    (i) =>
      (filter === 'all' ||
        (filter === 'unread'
          ? !i.read
          : filter === 'system'
            ? i.public
            : !i.public)) &&
      (!topic || topic === i.type) &&
      normalize(`${i.title} ${i.body}`).includes(normalize(keyword)),
  )
  const types = [...new Set(personal.map((i) => i.type).filter(Boolean))]
  async function mark(item?: (typeof items)[number]) {
    if (busy) return
    setBusy(true)
    try {
      if (item?.public) setSeen(changeSeen([item.id], !item.read))
      else {
        if (item) await apiService.markNotificationAsRead(item.id)
        else if (personal.some((n) => !n.is_read))
          await apiService.markAllNotificationsAsRead()
        setPersonal((prev) =>
          prev.map((n) =>
            !item || item.id === n.id ? { ...n, is_read: true } : n,
          ),
        )
        if (!item && publicItems.length)
          setSeen(changeSeen(publicItems.map((n) => n.id)))
      }
      window.dispatchEvent(new Event(readEvent))
    } catch {
      error(
        'ثبت وضعیت انجام نشد',
        'دسترسی مرورگر و اتصال را بررسی و دوباره تلاش کنید.',
      )
    } finally {
      setBusy(false)
    }
  }
  function reset() {
    setKeyword('')
    setTopic('')
    setFilter('all')
    setLimit(8)
  }
  return (
    <div className="space-y-4">
      <section className="p-3 sm:p-4 rounded-surface bg-card border border-border shadow-surface space-y-3">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {keys.map((k) => (
            <button
              type="button"
              key={k}
              aria-pressed={filter === k}
              onClick={() => {
                setFilter(k)
                setTopic('')
                setLimit(8)
              }}
              className="flex items-center justify-between gap-1 rounded-control min-h-11 px-3 border border-border hover:bg-muted aria-pressed:bg-primary aria-pressed:text-primary-foreground text-xs font-bold"
            >
              {tabs[k]} <span>{counts[k].toLocaleString('fa')}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="min-w-0 flex-auto sm:flex-1">
            <SearchInput
              ariaLabel="جستجو در پیام‌ها"
              placeholder="جستجو در پیام‌ها"
              debounceMs={250}
              value={keyword}
              onChange={(q) => {
                setKeyword(q)
                setLimit(8)
              }}
            />
          </div>
          {types.length > 0 && filter !== 'system' && (
            <select
              aria-label="موضوع اعلان"
              className="bg-background max-w-full rounded-control border border-border text-xs px-3 h-10"
              value={topic}
              onChange={(e) => {
                setTopic(e.target.value)
                setLimit(8)
              }}
            >
              <option value="">همه موضوع‌ها</option>
              {types.map((t) => (
                <option key={t} value={t}>
                  {topics[t] || t}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            aria-label="تازه‌سازی اعلان‌ها"
            disabled={busy || loading}
            onClick={load}
            className="rounded-control border border-border hover:bg-muted size-10 grid place-items-center"
          >
            <RefreshCw className={loading ? 'size-4 animate-spin' : 'size-4'} />
          </button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span role="status" className="text-muted-foreground">
            {results.length.toLocaleString('fa')} پیام
          </span>
          {counts.unread > 0 && !issue && (
            <button
              type="button"
              disabled={busy || loading}
              className="inline-flex items-center gap-2 h-10 px-3 rounded-control bg-secondary hover:bg-muted font-bold disabled:opacity-50"
              onClick={() => mark()}
            >
              <CheckCheck className="size-4" />
              خواندن همه پیام‌ها
            </button>
          )}
        </div>
      </section>
      {issue && (
        <div
          role="alert"
          className="text-sm p-4 border border-destructive/30 rounded-surface"
        >
          دریافت {issue} انجام نشد.{' '}
          <button type="button" className="underline" onClick={load}>
            تلاش دوباره
          </button>
        </div>
      )}
      {loading && !items.length ? (
        <LoadingState message="در حال دریافت پیام‌ها…" />
      ) : !results.length && !issue ? (
        <div className="text-center rounded-surface bg-card border border-dashed py-10 text-sm">
          <Bell className="mx-auto mb-3 size-6 text-muted-foreground" />
          {items.length || keyword || topic ? (
            <>
              <p>پیامی با این فیلترها پیدا نشد.</p>
              <button type="button" className="mt-3 underline" onClick={reset}>
                حذف فیلترها
              </button>
            </>
          ) : (
            <p>هنوز پیامی دریافت نکرده‌اید.</p>
          )}
        </div>
      ) : null}
      {results.slice(0, limit).map((item) => (
        <article
          key={item.key}
          className="rounded-surface border border-border bg-card shadow-surface p-4 space-y-3 [overflow-wrap:anywhere]"
        >
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            {item.public ? (
              <Megaphone className="size-4" />
            ) : (
              <Bell className="size-4" />
            )}
            {item.label}
            {!item.read && (
              <span className="bg-brand/10 text-brand px-2 py-1 rounded-control">
                جدید
              </span>
            )}
            <time className="ms-auto">
              {Number.isFinite(Date.parse(item.created_at))
                ? new Date(item.created_at).toLocaleString('fa-IR', {
                    dateStyle: 'short',
                    timeStyle: 'short',
                  })
                : 'زمان نامشخص'}
            </time>
          </div>
          <details className="group">
            <summary className="flex items-center gap-2 justify-between cursor-pointer text-sm font-bold leading-7">
              {item.title}
              <ChevronDown className="size-4 shrink-0 group-open:rotate-180" />
            </summary>
            <div className="pt-3 text-sm leading-7">
              {item.image && (
                <EditorialImage
                  src={item.image}
                  alt=""
                  className="w-full max-h-64 object-contain rounded-control"
                />
              )}
              {item.public ? (
                <MarkdownRenderer content={item.body} />
              ) : (
                <p className="whitespace-pre-wrap">{item.body}</p>
              )}
            </div>
          </details>
          <div className="flex items-center flex-wrap gap-2 border-t border-border pt-2 text-xs">
            {item.link && /^\/(?![/\\])/.test(item.link) && (
              <Link
                to={item.link}
                className="rounded-control bg-primary text-primary-foreground px-3 py-2"
              >
                پیگیری پیام
              </Link>
            )}
            {(!item.read || item.public) && (
              <button
                type="button"
                disabled={busy || loading}
                onClick={() => mark(item)}
                className="ms-auto hover:bg-muted px-3 h-10 rounded-control font-bold"
              >
                {item.read
                  ? 'برگرداندن به خوانده‌نشده'
                  : 'علامت‌گذاری به‌عنوان خوانده‌شده'}
              </button>
            )}
            {item.read && !item.public && (
              <span className="inline-flex gap-1 text-muted-foreground items-center">
                <CheckCheck className="size-4" />
                خوانده‌شده
              </span>
            )}
          </div>
        </article>
      ))}
      {results.length > limit && (
        <button
          type="button"
          onClick={() => setLimit((l) => l + 8)}
          className="rounded-control border w-full h-11 text-xs"
        >
          نمایش پیام‌های بیشتر
        </button>
      )}
    </div>
  )
}
