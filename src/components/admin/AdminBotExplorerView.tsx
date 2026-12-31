import {
  AlertCircle,
  Bot,
  Boxes,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Plus,
  RefreshCw,
} from 'lucide-react'
import React, { useEffect, useMemo, useState } from 'react'
import { apiService } from '../../services/api'
import type {
  AdminProduct,
  BotCatalogProduct,
  BotProviderSetting,
} from '../../types'
import { formatNumber, toPersianDigits } from '../../utils/formatters'
import { LoadingState } from '../vibefarsi/LoadingState'
import { SearchInput } from '../vibefarsi/SearchInput'
import { ToggleSwitch } from '../vibefarsi/ToggleSwitch'
import { CatalogPrice, canImport, usesCredits } from './CatalogPrice'
import { FetchBotModal } from './FetchBotModal'

interface AdminBotExplorerViewProps {
  onProductImported?: (product: AdminProduct) => void
}

export const AdminBotExplorerView: React.FC<AdminBotExplorerViewProps> = ({
  onProductImported,
}) => {
  const [providers, setProviders] = useState<BotProviderSetting[]>([])
  const [selectedBotFilter, setSelectedBotFilter] = useState<string>('all')
  const [catalogs, setCatalogs] = useState<
    Record<
      string,
      {
        items?: BotCatalogProduct[]
        error?: string
      }
    >
  >({})
  const catalogItems = useMemo(
    () =>
      providers.flatMap((p) =>
        p.has_api_key ? (catalogs[p.key]?.items ?? []) : [],
      ),
    [providers, catalogs],
  )
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [inStockOnly, setInStockOnly] = useState(false)
  const [groupByShared, setGroupByShared] = useState(false)
  const [liveUSDTRate, setLiveUSDTRate] = useState(0)

  // Pagination State
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)

  // Auto-Sync / Background Polling State
  const [autoSyncEnabled, setAutoSyncEnabled] = useState(false)
  const [autoSyncInterval, setAutoSyncInterval] = useState<number>(300) // 5 minutes default

  // Expandable shared multi-bot items state
  const [expandedSharedKey, setExpandedSharedKey] = useState<string | null>(
    null,
  )

  // Fetch Modal State & Targeted Direct Import Product
  const [isFetchModalOpen, setIsFetchModalOpen] = useState(false)
  const [selectedProductForModal, setSelectedProductForModal] =
    useState<BotCatalogProduct | null>(null)

  const [settingsError, setSettingsError] = useState('')
  const errors = [
    settingsError,
    ...providers.map((p) => catalogs[p.key]?.error),
  ].filter(Boolean)
  const requestId = React.useRef(0)
  const loadData = async (forceRefresh = false) => {
    const request = ++requestId.current
    setLoading(true)
    try {
      apiService
        .getInstantDeliverySettings()
        .then((data) => {
          if (request === requestId.current)
            setLiveUSDTRate(data?.effective_usd_rate || 0)
        })
        .catch(() => {
          if (request === requestId.current) setLiveUSDTRate(0)
        })
      const provList = await apiService.getBotProviderSettings()
      if (request !== requestId.current) return
      setProviders(provList)
      setSettingsError('')
      // Switching the filter is local. Only explicit refreshes can target a single source.
      const targets = provList.filter(
        (p) =>
          p.has_api_key &&
          (!forceRefresh ||
            selectedBotFilter === 'all' ||
            p.key === selectedBotFilter),
      )
      setCatalogs((previous) =>
        Object.fromEntries(
          provList
            .filter((p) => p.has_api_key && previous[p.key])
            .map((p) => [p.key, previous[p.key]]),
        ),
      )
      await Promise.all(
        targets.map(async (p) => {
          try {
            const items = await apiService.getBotCatalog(p.key, forceRefresh)
            if (request === requestId.current)
              setCatalogs((previous) => ({ ...previous, [p.key]: { items } }))
          } catch (err) {
            if (request !== requestId.current) return
            const reason =
              err instanceof Error ? err.message : 'دریافت کاتالوگ ناموفق بود'
            // Never offer a stale product for import after a failed refresh.
            setCatalogs((previous) => ({
              ...previous,
              [p.key]: { error: `${p.name_fa || p.key} — ${reason}` },
            }))
          }
        }),
      )
    } catch (err) {
      if (request !== requestId.current) return
      setSettingsError(
        err instanceof Error ? err.message : 'خطا در دریافت کاتالوگ ربات‌ها',
      )
    } finally {
      if (request === requestId.current) setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
    return () => {
      requestId.current++
    }
  }, [])

  // Reset page when filters change
  useEffect(() => {
    setPage(1)
  }, [search, inStockOnly, selectedBotFilter, groupByShared, pageSize])

  // Background Auto-Fetch Timer
  useEffect(() => {
    if (!autoSyncEnabled || autoSyncInterval <= 0) return
    const timer = setInterval(() => {
      loadData(true)
    }, autoSyncInterval * 1000)
    return () => clearInterval(timer)
  }, [autoSyncEnabled, autoSyncInterval, selectedBotFilter])

  const getProviderOfficialName = (key: string) =>
    providers.find((p) => p.key === key)?.name_fa || key

  const getProviderBadgeColor = (key: string) => {
    switch (key) {
      case 'insightx':
        return 'bg-primary/10 text-primary border-primary/20'
      case 'stackvault':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/20'
      case 'paglu':
        return 'bg-amber-500/10 text-amber-500 border-amber-500/20'
      case 'jero':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
      case 'supreme':
        return 'bg-rose-500/10 text-rose-500 border-rose-500/20'
      case 'aisubs':
        return 'bg-primary/10 text-primary border-primary/20'
      default:
        return 'bg-muted text-muted-foreground'
    }
  }

  // A missing snapshot is unknown, while a successful empty result is a real zero.
  const botStats = providers.map((prov) => {
    const result = catalogs[prov.key]
    const count = prov.has_api_key
      ? (result?.items?.length ?? prov.catalog_count)
      : undefined
    return {
      ...prov,
      name: prov.name_fa || prov.key,
      count,
      stored: count !== undefined && !result?.items,
    }
  })
  const knownCounts = botStats.flatMap((bot) =>
    bot.count === undefined ? [] : [bot.count],
  )
  const totalLabel = knownCounts.length
    ? formatNumber(knownCounts.reduce((a, b) => a + b, 0))
    : '—'
  const hasSnapshot = botStats.some((bot) => bot.stored)
  const incomplete = botStats.some(
    (bot) => bot.has_api_key && bot.count === undefined,
  )

  // Filter items
  const filteredItems = useMemo(() => {
    return catalogItems.filter((item) => {
      if (
        selectedBotFilter !== 'all' &&
        item.provider_key !== selectedBotFilter
      ) {
        return false
      }
      if (
        inStockOnly &&
        !item.in_stock &&
        item.stock <= 0 &&
        (item.shop_stock || 0) <= 0
      ) {
        return false
      }
      if (!search.trim()) return true
      const q = search.toLowerCase().trim()
      return (
        item.name.toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
      )
    })
  }, [catalogItems, selectedBotFilter, inStockOnly, search])

  // Process rows: either flat (every product visible directly) or grouped by shared titles
  const processedRows = useMemo(() => {
    if (!groupByShared || selectedBotFilter !== 'all') {
      return filteredItems.map((item) => ({
        isGroup: false,
        key: `${item.provider_key}-${item.id}`,
        title: item.name,
        item,
        providers: [item],
      }))
    }

    // Normalized grouping: clean spaces and punctuation without stripping unicode/persian letters
    const map = new Map<string, BotCatalogProduct[]>()
    filteredItems.forEach((item) => {
      const cleanKey = item.name
        .trim()
        .toLowerCase()
        .replace(/[\s\-_.:,;/|\\+()]+/g, '')
      const finalKey = canImport(item)
        ? cleanKey || item.name
        : `standalone:${item.provider_key}:${item.id}`
      if (!map.has(finalKey)) {
        map.set(finalKey, [])
      }
      map.get(finalKey)?.push(item)
    })

    const rows: Array<{
      isGroup: boolean
      key: string
      title: string
      item: BotCatalogProduct
      providers: BotCatalogProduct[]
    }> = []

    map.forEach((items, normKey) => {
      const distinctProv = new Set(items.map((i) => i.provider_key))
      if (distinctProv.size > 1 && items.length > 1) {
        const sorted = [...items].sort(
          (a, b) => (a.price_usd || 0) - (b.price_usd || 0),
        )
        rows.push({
          isGroup: true,
          key: normKey,
          title: sorted[0].name,
          item: sorted[0],
          providers: sorted,
        })
      } else {
        items.forEach((it) => {
          rows.push({
            isGroup: false,
            key: `${it.provider_key}-${it.id}`,
            title: it.name,
            item: it,
            providers: [it],
          })
        })
      }
    })

    return rows
  }, [filteredItems, selectedBotFilter, groupByShared])

  // Pagination calculation
  const totalItems = processedRows.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const currentPage = Math.min(page, totalPages)
  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return processedRows.slice(start, start + pageSize)
  }, [processedRows, currentPage, pageSize])

  const handleOpenDirectImport = (prod: BotCatalogProduct) => {
    if (!canImport(prod)) return
    setSelectedProductForModal(prod)
    setIsFetchModalOpen(true)
  }

  return (
    <div
      className="space-y-6 text-foreground text-right select-none animate-in fade-in duration-200"
      dir="rtl"
    >
      {errors.length > 0 && (
        <div
          role="alert"
          className="rounded-control bg-destructive/10 text-destructive p-3 text-sm"
        >
          {errors.map((message) => (
            <p key={message}>{message}</p>
          ))}
        </div>
      )}
      {/* 1. Header Overview & KPI Breakdown Cards */}
      <div
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3"
        aria-busy={loading}
      >
        {/* Total Metric Card */}
        <div className="col-span-2 sm:col-span-1 p-4 rounded-surface border border-border/80 bg-card shadow-surface space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground font-bold">
            <span>کل محصولات دریافتی</span>
            <Boxes className="w-4 h-4 text-brand" />
          </div>
          <div className="text-2xl font-black text-foreground font-sans pt-1">
            {totalLabel}
          </div>
          <p className="text-[10px] text-muted-foreground">
            {incomplete
              ? 'جمع منابع دارای آمار'
              : hasSnapshot
                ? 'شامل آخرین آمار ذخیره‌شده'
                : 'از منابع تأمین'}
          </p>
        </div>

        {/* Per-Bot Metric Badges */}
        {botStats.map((bot) => (
          <button
            type="button"
            aria-pressed={selectedBotFilter === bot.key}
            disabled={!bot.has_api_key}
            key={bot.key}
            onClick={() =>
              setSelectedBotFilter(
                selectedBotFilter === bot.key ? 'all' : bot.key,
              )
            }
            className={`text-right disabled:cursor-default p-3.5 rounded-surface border transition-all cursor-pointer shadow-surface space-y-1 ${
              selectedBotFilter === bot.key
                ? 'border-brand bg-brand/5 ring-1 ring-brand/30'
                : 'border-border/60 bg-card hover:bg-muted/40'
            }`}
          >
            <span className="flex items-center justify-between text-[11px]">
              <span className="font-bold truncate text-foreground">
                {bot.name}
              </span>
              <span
                className={`w-2 h-2 rounded-full ${
                  bot.is_connected
                    ? 'bg-emerald-400 animate-pulse'
                    : bot.has_api_key
                      ? 'bg-amber-400'
                      : 'bg-muted-foreground/40'
                }`}
              />
            </span>
            <span className="block text-lg font-black text-foreground font-sans">
              {bot.count === undefined ? '—' : formatNumber(bot.count)}{' '}
              <span className="text-[10px] font-normal text-muted-foreground font-sans">
                {!bot.has_api_key
                  ? 'بدون کلید'
                  : bot.stored
                    ? 'محصول ذخیره‌شده'
                    : bot.count !== undefined
                      ? 'محصول'
                      : loading
                        ? 'در حال دریافت'
                        : 'آمار نامشخص'}
              </span>
            </span>
            <span className="text-[10px] text-muted-foreground font-sans flex items-center justify-between">
              <span>آخرین مانده:</span>
              <span className="font-bold text-brand">
                {usesCredits(bot.key, bot.currency) || !bot.is_connected
                  ? '—'
                  : `$${bot.balance_usd?.toFixed(2)}`}
              </span>
            </span>
          </button>
        ))}
      </div>

      {/* 2. Control Toolbar (Filters, Search, Auto-Sync & Grouping) */}
      <div className="bg-card p-4 sm:p-5 rounded-surface border border-border/80 shadow-surface space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 pb-3">
          <div>
            <h4 className="text-sm sm:text-base font-black text-foreground flex items-center gap-2">
              <Bot className="w-4 h-4 text-brand" />
              <span>مقایسهٔ محصولات تأمین‌کنندگان</span>
            </h4>
            <p className="text-xs text-muted-foreground mt-0.5">
              مشاهده محصولات همه ربات‌ها، مقایسه قیمت دلاری و تومانی زنده و
              افزودن مستقیم به عنوان پیش‌نویس به فروشگاه
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-muted-foreground font-sans">
              {loading && !totalItems ? (
                'در حال دریافت…'
              ) : (
                <>
                  نمایش {toPersianDigits(paginatedRows.length)} از{' '}
                  {formatNumber(totalItems)} محصول
                </>
              )}
            </span>
          </div>
        </div>

        {/* Bot Provider Filter Selector & Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <label className="text-xs font-bold text-muted-foreground whitespace-nowrap">
              فیلتر ربات مبدا:
            </label>
            <select
              value={selectedBotFilter}
              onChange={(e) => setSelectedBotFilter(e.target.value)}
              className="h-9 px-3 text-xs font-bold rounded-control border border-border/60 bg-card text-foreground cursor-pointer outline-none focus:border-brand shadow-xs min-w-[220px]"
            >
              <option value="all">🌐 همه ربات‌ها ({totalLabel} کالا)</option>
              {botStats.map((p) => (
                <option key={p.key} value={p.key} disabled={!p.has_api_key}>
                  {p.name} (
                  {p.count === undefined ? '—' : formatNumber(p.count)} کالا)
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Grouping Toggle */}
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/20 px-2.5 py-1.5 rounded-control border border-border/60">
              <ToggleSwitch
                checked={groupByShared}
                onChange={setGroupByShared}
                size="sm"
                variant="brand"
              />
              <span className="font-bold">گروه‌بندی اقلام مشترک</span>
            </div>

            {/* In-Stock Toggle */}
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/20 px-2.5 py-1.5 rounded-control border border-border/60">
              <ToggleSwitch
                checked={inStockOnly}
                onChange={setInStockOnly}
                size="sm"
                variant="brand"
              />
              <span>فقط موجودی‌ها</span>
            </div>

            {/* Auto-sync background */}
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/20 px-2.5 py-1.5 rounded-control border border-border/60">
              <ToggleSwitch
                checked={autoSyncEnabled}
                onChange={setAutoSyncEnabled}
                size="sm"
                variant="brand"
              />
              <span className="font-bold">استعلام خودکار</span>
              {autoSyncEnabled && (
                <select
                  value={autoSyncInterval}
                  onChange={(e) => setAutoSyncInterval(Number(e.target.value))}
                  className="bg-card text-foreground rounded-control border border-border/40 text-[10px] font-bold px-1.5 py-0.5 outline-none cursor-pointer font-sans"
                >
                  <option value={60}>هر ۱ دقیقه</option>
                  <option value={180}>هر ۳ دقیقه</option>
                  <option value={300}>هر ۵ دقیقه</option>
                  <option value={600}>هر ۱۰ دقیقه</option>
                </select>
              )}
            </div>

            <div className="w-48 sm:w-56">
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="جستجو در محصولات ربات..."
                debounceMs={250}
              />
            </div>

            <button
              type="button"
              onClick={() => loadData(true)}
              disabled={loading}
              className="h-9 px-3 rounded-control border border-border/60 bg-secondary text-secondary-foreground text-xs font-bold hover:bg-muted flex items-center gap-1.5 cursor-pointer shadow-control transition-all duration-motion active:scale-95"
              title="استعلام تازه از ربات‌ها"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-brand' : ''}`}
              />
              <span className="hidden sm:inline">بروزرسانی</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. Catalog Table */}
      {loading && !paginatedRows.length ? (
        <div className="bg-card rounded-surface border border-border/80 shadow-surface overflow-hidden">
          <LoadingState
            message="در حال استعلام کاتالوگ و موجودی زنده از تأمین‌کنندگان…"
            subMessage="دریافت لحظه‌ای قیمت‌های دلاری، وضعیت انبار و ارزیابی تومانی با نرخ SwapWallet"
            minHeight="35vh"
          />
        </div>
      ) : paginatedRows.length === 0 ? (
        <div className="p-12 text-center text-muted-foreground bg-card rounded-surface border border-border/80 shadow-surface space-y-3">
          <AlertCircle className="w-8 h-8 text-amber-500 mx-auto" />
          <h4 className="text-sm font-bold text-foreground">
            محصولی در کاتالوگ ربات‌ها یافت نشد
          </h4>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed">
            بررسی فرمایید کلیدهای وب‌سرویس ربات‌ها در تب «کلیدهای API» ذخیره شده
            باشند یا فیلترهای جستجو را پاک کنید.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('')
              setSelectedBotFilter('all')
              setInStockOnly(false)
            }}
            className="h-9 px-4 rounded-control border border-border/60 bg-secondary hover:bg-muted text-xs font-bold transition shadow-xs cursor-pointer inline-flex items-center gap-1.5"
          >
            <span>پاکسازی فیلترها</span>
          </button>
        </div>
      ) : (
        <div className="bg-card rounded-surface border border-border/80 shadow-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-center text-xs">
              <thead>
                <tr className="border-b border-border/60 bg-muted/30 text-muted-foreground font-bold">
                  <th className="py-3.5 px-4 text-center">ربات مبدا</th>
                  <th className="py-3.5 px-4 text-center">
                    عنوان و شناسه محصول
                  </th>
                  <th className="py-3.5 px-4 text-center">
                    قیمت پایه خرید و موجودی ربات
                  </th>
                  <th className="py-3.5 px-4 text-center">وضعیت در فروشگاه</th>
                  <th className="py-3.5 px-4 text-center">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {paginatedRows.map((row) => {
                  const bestItem = row.item
                  const isAvailable =
                    bestItem.in_stock ||
                    bestItem.stock > 0 ||
                    bestItem.unlimited
                  const isExpanded = expandedSharedKey === row.key

                  return (
                    <React.Fragment key={row.key}>
                      <tr className="hover:bg-muted/20 transition-colors">
                        {/* Provider Badge */}
                        <td className="py-3.5 px-4 text-center">
                          {row.isGroup ? (
                            <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-control text-[10px] font-bold bg-primary/10 text-primary border border-primary/20 font-sans">
                              {toPersianDigits(row.providers.length)} تامین‌کننده
                            </span>
                          ) : (
                            <span
                              className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-control text-[10px] font-bold border font-sans ${getProviderBadgeColor(bestItem.provider_key)}`}
                            >
                              {getProviderOfficialName(bestItem.provider_key)}
                            </span>
                          )}
                        </td>

                        {/* Title & Numeric ID */}
                        <td className="py-3.5 px-4 text-center font-bold text-foreground">
                          <div className="flex items-center justify-center gap-2">
                            {bestItem.emoji && (
                              <span className="text-sm shrink-0">
                                {bestItem.emoji}
                              </span>
                            )}
                            <span className="line-clamp-1">{row.title}</span>
                          </div>
                          <div className="text-[10px] text-muted-foreground font-mono font-sans mt-0.5 text-center">
                            شناسه: #
                            {toPersianDigits(
                              bestItem.numeric_id || bestItem.id,
                            )}
                          </div>
                          {row.isGroup && (
                            <div className="mt-1 flex items-center justify-center">
                              <span
                                onClick={() =>
                                  setExpandedSharedKey(
                                    isExpanded ? null : row.key,
                                  )
                                }
                                className="inline-flex items-center gap-1 text-[10px] font-bold text-brand hover:underline cursor-pointer"
                              >
                                {isExpanded ? (
                                  <>
                                    <ChevronUp className="w-3 h-3" />
                                    <span>بستن مقایسه قیمت‌ها</span>
                                  </>
                                ) : (
                                  <>
                                    <ChevronDown className="w-3 h-3" />
                                    <span>
                                      مقایسه قیمت{' '}
                                      {toPersianDigits(row.providers.length)}{' '}
                                      ربات
                                    </span>
                                  </>
                                )}
                              </span>
                            </div>
                          )}
                        </td>

                        {/* Unified Stacked Column: Toman, USD & Stock */}
                        <td className="py-3.5 px-4 text-center font-sans">
                          <CatalogPrice
                            product={bestItem}
                            rate={liveUSDTRate}
                            grouped={row.isGroup}
                          />
                          <div className="mt-1 flex justify-center">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-control text-[10px] font-bold ${
                                isAvailable
                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                  : 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${isAvailable ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`}
                              />
                              <span className="font-sans">
                                {bestItem.unlimited
                                  ? 'نامحدود (∞)'
                                  : isAvailable
                                    ? `${formatNumber(bestItem.stock)} قابل خرید`
                                    : (bestItem.shop_stock || 0) > 0
                                      ? `انبار تامین‌کننده: ${formatNumber(bestItem.shop_stock || 0)}`
                                      : 'ناموجود'}
                              </span>
                            </span>
                          </div>
                        </td>

                        {/* Store Connection Status */}
                        <td className="py-3.5 px-4 text-center">
                          {bestItem.is_linked ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-control text-[11px] font-bold bg-primary/10 text-primary border border-primary/20">
                              <Check className="w-3 h-3 text-brand" />
                              <span>متصل به کاتالوگ</span>
                            </span>
                          ) : (
                            <span className="text-[11px] text-muted-foreground/70">
                              آزاد (بدون اتصال)
                            </span>
                          )}
                        </td>

                        {/* Action Buttons */}
                        <td className="py-3.5 px-4 text-center">
                          <button
                            type="button"
                            disabled={!canImport(bestItem)}
                            onClick={() => handleOpenDirectImport(bestItem)}
                            className="h-8 px-3.5 rounded-control bg-primary hover:bg-primary-hover text-primary-foreground font-black text-xs duration-motion active:scale-[0.98] shadow-control inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>
                              {canImport(bestItem)
                                ? 'افزودن به فروشگاه'
                                : 'فقط نمایش'}
                            </span>
                          </button>
                        </td>
                      </tr>

                      {/* Expandable Sub-table for Shared Multi-Bot Products */}
                      {row.isGroup && isExpanded && (
                        <tr className="bg-muted/15 border-b border-border/60">
                          <td colSpan={5} className="p-3 sm:p-4 text-center">
                            <div className="bg-card rounded-surface border border-border/80 p-3 sm:p-4 space-y-2 text-right shadow-xs">
                              <div className="flex items-center justify-between pb-2 border-b border-border/40 text-xs font-bold text-foreground">
                                <span>
                                  مقایسه قیمت و موجودی این محصول بین ربات‌های
                                  تامین‌کننده:
                                </span>
                                <span className="text-[11px] text-muted-foreground">
                                  مرتب‌شده بر اساس ارزان‌ترین به گران‌ترین
                                </span>
                              </div>

                              <div className="overflow-x-auto">
                                <table className="w-full text-center text-xs">
                                  <thead>
                                    <tr className="bg-muted/40 text-muted-foreground text-[10px] font-bold">
                                      <th className="py-2 px-3 text-center">
                                        ربات
                                      </th>
                                      <th className="py-2 px-3 text-center">
                                        قیمت و موجودی
                                      </th>
                                      <th className="py-2 px-3 text-center">
                                        عملیات
                                      </th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-border/40">
                                    {row.providers.map((pSub) => (
                                      <tr
                                        key={`${pSub.provider_key}-${pSub.id}`}
                                        className="hover:bg-muted/30"
                                      >
                                        <td className="py-2.5 px-3 text-center">
                                          <span
                                            className={`inline-flex items-center px-2 py-0.5 rounded-control text-[10px] font-bold border font-sans ${getProviderBadgeColor(pSub.provider_key)}`}
                                          >
                                            {getProviderOfficialName(
                                              pSub.provider_key,
                                            )}{' '}
                                            (#{pSub.id})
                                          </span>
                                        </td>
                                        <td className="py-2.5 px-3 text-center font-sans">
                                          <CatalogPrice
                                            product={pSub}
                                            rate={liveUSDTRate}
                                          />
                                          <div className="mt-1">
                                            <span
                                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-control text-[11px] font-bold ${
                                                pSub.in_stock ||
                                                pSub.stock > 0 ||
                                                pSub.unlimited
                                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                                  : 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                                              }`}
                                            >
                                              <span className="font-sans">
                                                {pSub.unlimited
                                                  ? 'نامحدود (∞)'
                                                  : pSub.stock > 0
                                                    ? `${formatNumber(pSub.stock)} قابل خرید${(pSub.shop_stock || 0) > 0 ? ` · انبار ${formatNumber(pSub.shop_stock || 0)}` : ''}`
                                                    : (pSub.shop_stock || 0) > 0
                                                      ? `انبار تامین‌کننده: ${formatNumber(pSub.shop_stock || 0)}`
                                                      : 'ناموجود'}
                                              </span>
                                            </span>
                                          </div>
                                        </td>
                                        <td className="py-2.5 px-3 text-center">
                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleOpenDirectImport(pSub)
                                            }
                                            className="h-7 px-2.5 rounded-control bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-[11px] shadow-xs flex items-center justify-center gap-1 mx-auto cursor-pointer duration-motion active:scale-95"
                                          >
                                            <Plus className="w-3 h-3" />
                                            <span>
                                              افزودن با{' '}
                                              {getProviderOfficialName(
                                                pSub.provider_key,
                                              )}
                                            </span>
                                          </button>
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="p-4 border-t border-border/60 bg-muted/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-muted-foreground font-sans">
              <div className="flex items-center gap-3">
                <span>
                  نمایش صفحه {toPersianDigits(currentPage)} از{' '}
                  {toPersianDigits(totalPages)} (مجموع{' '}
                  {formatNumber(totalItems)} محصول)
                </span>

                <div className="flex items-center gap-1">
                  <span className="text-[11px] font-bold">تعداد در صفحه:</span>
                  <select
                    value={pageSize}
                    onChange={(e) => setPageSize(Number(e.target.value))}
                    className="h-7 px-2 rounded-control border border-border/60 bg-card text-foreground font-sans text-xs outline-none cursor-pointer"
                  >
                    <option value={10}>۱۰</option>
                    <option value={25}>۲۵</option>
                    <option value={50}>۵۰</option>
                    <option value={100}>۱۰۰</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-1.5 self-center sm:self-auto">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setPage(currentPage - 1)}
                  className="p-1.5 rounded-control border border-border/60 bg-card hover:bg-muted text-foreground disabled:opacity-40 cursor-pointer transition-colors"
                  title="صفحه قبل"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const pageNum = i + 1
                    return (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => setPage(pageNum)}
                        className={`w-7 h-7 rounded-control text-xs font-bold transition-all cursor-pointer ${
                          currentPage === pageNum
                            ? 'bg-primary text-primary-foreground shadow-control font-black'
                            : 'border border-border/60 bg-card hover:bg-muted text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        {toPersianDigits(pageNum)}
                      </button>
                    )
                  })}
                </div>

                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage(currentPage + 1)}
                  className="p-1.5 rounded-control border border-border/60 bg-card hover:bg-muted text-foreground disabled:opacity-40 cursor-pointer transition-colors"
                  title="صفحه بعد"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Fetch & Pricing Calculator Modal with Direct Pre-selection */}
      <FetchBotModal
        isOpen={isFetchModalOpen}
        initialProduct={selectedProductForModal}
        onClose={() => {
          setIsFetchModalOpen(false)
          setSelectedProductForModal(null)
        }}
        onProductImported={(prod) => {
          loadData(true)
          if (onProductImported) onProductImported(prod)
        }}
      />
    </div>
  )
}
