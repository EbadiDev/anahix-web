import { ChevronLeft, ChevronRight, Package, Sparkles } from 'lucide-react'
import type React from 'react'
import { useEffect, useMemo, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { CartDrawer } from '../components/CartDrawer'
import { CatalogError } from '../components/CatalogError'
import { EditorialImage } from '../components/EditorialImage'
import { Header } from '../components/Header'
import { ProductCard } from '../components/ProductCard'
import { Breadcrumb } from '../components/vibefarsi/Breadcrumb'
import { LoadingState } from '../components/vibefarsi/LoadingState'
import { RangeSlider } from '../components/vibefarsi/RangeSlider'
import { SearchInput } from '../components/vibefarsi/SearchInput'
import { catalogOffer, catalogPrice, unavailable } from '../lib/catalog'
import { method, methods } from '../lib/delivery'
import { isActiveOrder } from '../lib/orderState'
import { api, apiService } from '../services/api'
import type { BannerItem, ContentCategory, Order, Product } from '../types'
import { formatNumber, toPersianDigits } from '../utils/formatters'

export const CategoryDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>()
  const [searchParams] = useSearchParams()
  const isDiscountOnly =
    searchParams.get('discount') === 'true' ||
    slug === 'discounts' ||
    slug === 'flash-sale'

  const [category, setCategory] = useState<ContentCategory | null>(null)
  const [categoryBanners, setCategoryBanners] = useState<BannerItem[]>([])
  const [subcategories, setSubcategories] = useState<ContentCategory[]>([])
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('all')
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [loadError, setLoadError] = useState(false)
  const [retry, setRetry] = useState(0)
  const [availableOnly, setAvailableOnly] = useState(false)
  const [limit, setLimit] = useState<number | null>(null)
  const ceiling = useMemo(
    () =>
      products.reduce(
        (max, p) => Math.max(max, Math.ceil(catalogPrice(p) / 100000) * 100000),
        10000000,
      ),
    [products],
  )
  const maxPrice = limit ?? ceiling
  const [deliveryFilter, setDeliveryFilter] = useState('all')
  const [durationFilter, setDurationFilter] = useState<
    'all' | '1m' | '3m' | '12m' | 'long'
  >('all')
  const [sortBy, setSortBy] = useState<
    'default' | 'price_asc' | 'price_desc' | 'sales'
  >('default')
  const [page, setPage] = useState<number>(1)
  const [pageSize, setPageSize] = useState<number>(9)

  const [orders] = useState<Order[]>(() => apiService.getCustomerOrders())

  function resetFilters() {
    setPage(1)
    setAvailableOnly(false)
    setLimit(null)
    setSearchQuery('')
    setDurationFilter('all')
    setDeliveryFilter('all')
    setSelectedSubcategory('all')
    setSortBy('default')
  }
  useEffect(() => {
    let stale = false
    resetFilters()
    setLoadError(false)
    setProducts([])
    setCategoryBanners([])
    setSubcategories([])
    setCategory(null)
    const currentSlug = slug || ''
    if (!currentSlug) return

    async function loadData() {
      setLoading(true)
      try {
        const [storeCats, allProds, catBanners] = await Promise.all([
          apiService.getStoreCategories().catch(() => []),
          apiService.getProducts(),
          api.getBanners('category_header').catch(() => []),
        ])
        if (stale) return
        setCategoryBanners(catBanners)

        if (isDiscountOnly) {
          setCategory({
            id: 'discounts',
            name: 'جشنواره محصولات و اشتراک‌های تخفیف‌دار',
            slug: 'discounts',
            type: 'product',
            icon: 'Flame',
            description:
              'اشتراک‌ها و پلن‌هایی که اکنون با قیمت کمتر عرضه می‌شوند.',
            sort_order: 1,
            is_active: true,
          })
          setSubcategories([])
          const filtered = allProds.filter((p) => catalogOffer(p).originalPrice)
          setProducts(filtered)
        } else {
          const matchedCat = storeCats.find((c: any) => c.slug === currentSlug)

          if (matchedCat) {
            setCategory({
              id: matchedCat.id,
              name: matchedCat.title_fa,
              slug: matchedCat.slug,
              type: 'product',
              icon: matchedCat.icon_url || 'Package',
              description: matchedCat.description || '',
              sort_order: matchedCat.sort_order || 1,
              is_active: matchedCat.is_active,
            })
            setSubcategories(
              (matchedCat.children || []).map((sub: any) => ({
                id: sub.id,
                name: sub.title_fa,
                slug: sub.slug,
                type: 'product',
                icon: sub.icon_url || 'Tag',
                sort_order: sub.sort_order || 1,
                is_active: sub.is_active,
              })),
            )
          } else {
            setCategory({
              id: currentSlug,
              name:
                currentSlug === 'all'
                  ? 'همه محصولات و اشتراک‌ها'
                  : currentSlug.replace(/_/g, ' '),
              slug: currentSlug,
              type: 'product',
              icon: 'Package',
              description:
                'لیست کامل محصولات و اشتراک‌های مرتبط با این دسته‌بندی',
              sort_order: 1,
              is_active: true,
            })
            setSubcategories([])
          }

          const filtered = allProds.filter(
            (p: Product) =>
              currentSlug === 'all' ||
              p.category === currentSlug ||
              (p.group_tag && p.group_tag === currentSlug),
          )
          setProducts(filtered)
        }
      } catch {
        if (!stale) setLoadError(true)
      } finally {
        if (!stale) setLoading(false)
      }
    }

    loadData()
    return () => {
      stale = true
    }
  }, [slug, isDiscountOnly, retry])

  // Filtered products within category based on price, delivery, and subcategory
  const filteredProducts = useMemo(() => {
    const list = products.filter((p) => {
      if (availableOnly && unavailable(p)) return false
      if (selectedSubcategory !== 'all') {
        const matchesCat = p.category === selectedSubcategory
        const matchesParent = p.parent_category_slug === selectedSubcategory
        const matchesGroup = p.group_tag === selectedSubcategory
        const matchesSlug = (p.slug || '')
          .toLowerCase()
          .includes(selectedSubcategory.toLowerCase())
        if (!matchesCat && !matchesParent && !matchesGroup && !matchesSlug)
          return false
      }

      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase()
        const matchTitleFa = p.title_fa.toLowerCase().includes(q)
        const matchTitleEn = p.title_en.toLowerCase().includes(q)
        const matchDesc = (p.description_fa || '').toLowerCase().includes(q)
        if (!matchTitleFa && !matchTitleEn && !matchDesc) return false
      }

      // Price filter
      const effectivePrice = catalogPrice(p)
      if (effectivePrice > maxPrice) return false

      if (deliveryFilter !== 'all' && method(p) !== deliveryFilter) return false
      // Duration filter
      if (durationFilter !== 'all') {
        const plans = p.plans || []
        const hasPlanMatching = plans.some((plan) => {
          if (!plan.duration_days) return false
          if (durationFilter === '1m') return plan.duration_days <= 31
          if (durationFilter === '3m')
            return plan.duration_days > 31 && plan.duration_days <= 95
          if (durationFilter === '12m')
            return plan.duration_days > 95 && plan.duration_days <= 370
          if (durationFilter === 'long') return plan.duration_days > 370
          return true
        })
        const productDays = p.duration_days || 0
        const matchesProductDuration =
          productDays > 0 &&
          (() => {
            if (durationFilter === '1m') return productDays <= 31
            if (durationFilter === '3m')
              return productDays > 31 && productDays <= 95
            if (durationFilter === '12m')
              return productDays > 95 && productDays <= 370
            if (durationFilter === 'long') return productDays > 370
            return true
          })()
        if (!hasPlanMatching && !matchesProductDuration) return false
      }

      return true
    })

    return list.sort((a, b) => {
      if (sortBy === 'price_asc') return catalogPrice(a) - catalogPrice(b)
      if (sortBy === 'price_desc') return catalogPrice(b) - catalogPrice(a)
      if (sortBy === 'sales') return (b.sales_count || 0) - (a.sales_count || 0)
      return 0
    })
  }, [
    products,
    selectedSubcategory,
    searchQuery,
    maxPrice,
    availableOnly,
    deliveryFilter,
    durationFilter,
    sortBy,
  ])

  const totalPages = Math.ceil(filteredProducts.length / pageSize) || 1
  const paginatedProducts = filteredProducts.slice(
    (page - 1) * pageSize,
    page * pageSize,
  )

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans transition-colors duration-200">
      <Header
        activeOrdersCount={orders.filter(isActiveOrder).length}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-5 w-full space-y-4">
        {/* Unified Graphite Breadcrumb Navigation */}
        <Breadcrumb items={[{ label: category?.name || 'دسته‌بندی' }]} />

        {/* Category Header Card - Graphite Technical Minimal */}
        <section className="rounded-surface border border-border bg-card p-4 sm:p-6 shadow-surface">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 text-right">
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-black text-foreground">
                {category?.name || 'محصولات'}
              </h1>
              {category?.description && (
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl">
                  {category.description}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Promotional Category Header Banner from Admin */}
        {categoryBanners.length > 0 && (
          <section className="space-y-4">
            {categoryBanners.slice(0, 1).map((cb) => (
              <div
                key={cb.id}
                className="relative overflow-hidden rounded-surface border border-border/80 bg-card shadow-surface h-44 sm:h-56 select-none group"
              >
                <EditorialImage
                  src={cb.image_url}
                  alt={cb.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-transparent flex flex-col justify-end p-6 text-right text-white space-y-1.5">
                  {cb.badge_text && (
                    <span className="self-start px-2.5 py-0.5 rounded-control bg-brand text-white font-black text-xs shadow-control">
                      {cb.badge_text}
                    </span>
                  )}
                  <h2 className="text-xl sm:text-2xl font-black text-white drop-shadow-sm">
                    {cb.title}
                  </h2>
                  {cb.subtitle && (
                    <p className="text-xs sm:text-sm text-white/90 max-w-xl line-clamp-2">
                      {cb.subtitle}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </section>
        )}

        {/* Category Filters Bar: Search, Dropdowns, and Range Slider (matching /offers and /best-sellers) */}
        <div className="bg-card rounded-surface border border-border/80 p-3.5 shadow-surface flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
          {/* Dynamic Dropdowns */}
          <div className="flex min-w-0 items-center gap-2.5 flex-wrap [&>div]:max-w-full">
            {subcategories.length > 0 && (
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-muted-foreground font-bold shrink-0">
                  زیردسته:
                </span>
                <select
                  aria-label="زیردسته"
                  value={selectedSubcategory}
                  onChange={(e) => {
                    setSelectedSubcategory(e.target.value)
                    setPage(1)
                  }}
                  className="min-w-0 max-w-full h-10 px-3 rounded-control border border-border/60 bg-muted/20 text-xs text-foreground outline-none focus:border-brand font-bold cursor-pointer"
                >
                  <option value="all">همه سرویس‌ها</option>
                  {subcategories.map((sub) => (
                    <option key={sub.id} value={sub.slug}>
                      {sub.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-muted-foreground font-bold shrink-0">
                شیوه تحویل:
              </span>
              <select
                aria-label="شیوه تحویل"
                value={deliveryFilter}
                onChange={(e) => {
                  setDeliveryFilter(e.target.value)
                  setPage(1)
                }}
                className="min-w-0 max-w-full h-10 px-2.5 rounded-control border border-border/60 bg-muted/20 text-xs text-foreground outline-none focus:border-brand font-bold cursor-pointer"
              >
                <option value="all">همه شیوه‌ها</option>
                {Object.entries(methods).map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-muted-foreground font-bold shrink-0">
                مدت دوره:
              </span>
              <select
                aria-label="مدت دوره"
                value={durationFilter}
                onChange={(e) => {
                  setDurationFilter(e.target.value as any)
                  setPage(1)
                }}
                className="min-w-0 max-w-full h-10 px-2.5 rounded-control border border-border/60 bg-muted/20 text-xs text-foreground outline-none focus:border-brand font-bold cursor-pointer"
              >
                <option value="all">همه دوره‌ها</option>
                <option value="1m">تا ۳۱ روز</option>
                <option value="3m">۳۲ تا ۹۵ روز</option>
                <option value="12m">۹۶ تا ۳۷۰ روز</option>
                <option value="long">بیش از ۳۷۰ روز</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-muted-foreground font-bold shrink-0">
                مرتب‌سازی:
              </span>
              <select
                aria-label="مرتب‌سازی"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value as any)
                  setPage(1)
                }}
                className="min-w-0 max-w-full h-10 px-2.5 rounded-control border border-border/60 bg-muted/20 text-xs text-foreground outline-none focus:border-brand font-bold cursor-pointer"
              >
                <option value="default">پیش‌فرض</option>
                <option value="price_asc">ارزان‌ترین</option>
                <option value="price_desc">گران‌ترین</option>
                <option value="sales">پرفروش‌ترین</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-muted-foreground font-bold shrink-0">
                تعداد:
              </span>
              <select
                aria-label="تعداد محصولات در صفحه"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value))
                  setPage(1)
                }}
                className="min-w-0 max-w-full h-10 px-2.5 rounded-control border border-border/60 bg-muted/20 text-xs text-foreground outline-none focus:border-brand font-bold cursor-pointer font-latin"
              >
                <option value={9}>۹ در صفحه</option>
                <option value={18}>۱۸ در صفحه</option>
                <option value={27}>۲۷ در صفحه</option>
              </select>
            </div>
          </div>

          {/* Search box with Debounce & Clear */}
          <div className="w-full lg:w-60 lg:shrink-0">
            <SearchInput
              value={searchQuery}
              onChange={(val) => {
                setSearchQuery(val)
                setPage(1)
              }}
              placeholder="جستجو در این دسته‌بندی..."
              debounceMs={250}
            />
          </div>
        </div>

        {/* RangeSlider Card - Graphite Minimal Technical */}
        <details className="rounded-surface border border-border bg-card p-3">
          <summary className="cursor-pointer text-xs font-bold leading-6">
            سقف قیمت ·{' '}
            {limit === null
              ? 'بدون محدودیت'
              : `${formatNumber(maxPrice)} تومان`}
          </summary>
          <div className="pt-3">
            <RangeSlider
              min={0}
              max={ceiling}
              step={100000}
              value={maxPrice}
              onChange={(val) => {
                setLimit(val === ceiling ? null : val)
                setPage(1)
              }}
              label="فیلتر بر اساس سقف قیمت:"
              presets={[
                { label: 'تا ۲ میلیون', value: 2000000 },
                { label: 'تا ۴ میلیون', value: 4000000 },
                { label: 'تا ۷ میلیون', value: 7000000 },
                { label: 'بدون محدودیت', value: ceiling },
              ]}
            />
          </div>
        </details>

        {/* Products Grid for this Category */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h2 className="font-black flex gap-2 items-center">
              <Sparkles className="size-4 text-brand" />
              نتایج{' '}
              <span
                aria-live="polite"
                className="text-sm text-muted-foreground"
              >
                {!loading &&
                  !loadError &&
                  formatNumber(filteredProducts.length)}
              </span>
            </h2>
            <div className="flex items-center gap-3 text-xs flex-wrap">
              <label className="flex items-center gap-2 min-h-10 cursor-pointer">
                <input
                  type="checkbox"
                  className="size-4 accent-primary"
                  checked={availableOnly}
                  onChange={(e) => {
                    setPage(1)
                    setAvailableOnly(e.target.checked)
                  }}
                />
                فقط موجودها
              </label>
              <button
                type="button"
                className="underline underline-offset-4 min-h-10"
                onClick={resetFilters}
              >
                حذف فیلترها
              </button>
            </div>
          </div>

          {loading ? (
            <LoadingState message="در حال بارگذاری محصولات دسته‌بندی..." />
          ) : loadError ? (
            <CatalogError retry={() => setRetry((n) => n + 1)} />
          ) : !products.length ? (
            <p className="py-8 text-center text-muted-foreground">
              در این دسته هنوز محصولی ثبت نشده است.
            </p>
          ) : filteredProducts.length === 0 ? (
            <div className="rounded-surface border border-border/60 bg-card p-12 text-center text-muted-foreground space-y-3 shadow-surface">
              <Package className="h-10 w-10 mx-auto text-muted-foreground/60" />
              <h3 className="font-bold text-foreground">
                محصولی با این مشخصات یافت نشد
              </h3>
              <p className="text-xs max-w-sm mx-auto">
                لطفاً فیلتر قیمت را افزایش داده یا عبارت جستجو را تغییر دهید.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-2 h-9 px-5 rounded-control bg-primary hover:bg-primary-hover text-primary-foreground font-black text-xs duration-motion ease-motion active:scale-[0.98] shadow-control cursor-pointer"
              >
                پاکسازی فیلترها
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {paginatedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onSelect={() => {}}
                  />
                ))}
              </div>

              {/* Full Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between p-3.5 bg-card rounded-surface border border-border/80 shadow-surface text-xs">
                  <span className="text-muted-foreground font-sans">
                    صفحه {toPersianDigits(page)} از{' '}
                    {toPersianDigits(totalPages)} (مجموع{' '}
                    {formatNumber(filteredProducts.length)} محصول)
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => p - 1)}
                      className="p-1.5 rounded-control border border-border/60 hover:bg-muted text-muted-foreground hover:text-foreground disabled:opacity-40 cursor-pointer"
                      title="صفحه قبلی"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                      (pNum) => (
                        <button
                          key={`cat-page-btn-${pNum}`}
                          type="button"
                          onClick={() => setPage(pNum)}
                          className={`w-7 h-7 rounded-control font-bold font-latin cursor-pointer transition-colors ${
                            page === pNum
                              ? 'bg-primary text-primary-foreground font-black'
                              : 'hover:bg-muted text-muted-foreground'
                          }`}
                        >
                          {pNum}
                        </button>
                      ),
                    )}
                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => p + 1)}
                      className="p-1.5 rounded-control border border-border/60 hover:bg-muted text-muted-foreground hover:text-foreground disabled:opacity-40 cursor-pointer"
                      title="صفحه بعدی"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </div>
  )
}
