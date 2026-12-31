import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  HelpCircle,
  Lock,
  Package,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Table,
  Zap,
} from 'lucide-react'
import type React from 'react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { AuthModal } from '../components/AuthModal'
import { BuyingGuide } from '../components/BuyingGuide'
import { CartDrawer } from '../components/CartDrawer'
import { MarkdownRenderer } from '../components/content/MarkdownRenderer'
import { Header } from '../components/Header'
import { OrderSuccessModal } from '../components/OrderSuccessModal'
import { PrePurchaseNoticeModal } from '../components/PrePurchaseNoticeModal'
import { ProductBadges } from '../components/ProductBadges'
import { ProductGallery } from '../components/ProductIdentity'
import { RelatedProducts } from '../components/RelatedProducts'
import { ProductReviewsSection } from '../components/reviews/ProductReviewsSection'
import { TelegramIcon } from '../components/SocialIcons'
import { StockAlertModal } from '../components/StockAlertModal'
import { Accordion } from '../components/vibefarsi/Accordion'
import { Breadcrumb } from '../components/vibefarsi/Breadcrumb'
import { LoadingState } from '../components/vibefarsi/LoadingState'
import { useNotification } from '../components/vibefarsi/NotificationContext'
import { QuantitySelector } from '../components/vibefarsi/QuantitySelector'
import { ScrollReveal } from '../components/vibefarsi/ScrollReveal'
import { cartStore, useCart } from '../lib/cartStore'
import { offer, stockLabel, unavailable } from '../lib/catalog'
import { deliveryLabel, requirements, timing } from '../lib/delivery'
import { isActiveOrder } from '../lib/orderState'
import { absolute, writeMetadata } from '../lib/seo'
import { apiService } from '../services/api'
import type {
  CustomerProfile,
  Order,
  ProductDetail,
  ProductPlan,
} from '../types'
import { getSiteBrandName, supportUrl } from '../utils/brand'
import { formatToman, toPersianDigits } from '../utils/formatters'

interface ProductDetailPageProps {
  orders: Order[]
  onOrderCreated: (order: Order) => void
  setBalance?: React.Dispatch<React.SetStateAction<number>>
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  orders,
  onOrderCreated,
  setBalance,
}) => {
  const { slug } = useParams<{ slug: string }>()
  const requestedPlanId = useLocation().state?.planId
  const cart = useCart()

  const [product, setProduct] = useState<ProductDetail | null>(null)

  const [customer, setCustomer] = useState<CustomerProfile | null>(null)
  const [themeSettings, setThemeSettings] = useState<any>(null)
  const [attempt, retry] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Plan selection state
  const [selectedPlan, setSelectedPlan] = useState<ProductPlan | null>(null)
  const [isStockAlertOpen, setIsStockAlertOpen] = useState(false)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [addedToast, setAddedToast] = useState(false)
  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const [successOrderModal, setSuccessOrderModal] = useState<Order | null>(null)
  const [isNoticeModalOpen, setIsNoticeModalOpen] = useState(false)
  const [_pendingNoticeAction, setPendingNoticeAction] = useState<
    'buy' | 'add' | null
  >(null)
  const { warning } = useNotification()

  // Fetch product detail by slug
  useEffect(() => {
    let isMounted = true
    async function loadData() {
      if (!slug) return
      setLoading(true)
      setError(null)
      setProduct(null)
      try {
        const [prodData, custData, theme] = await Promise.all([
          apiService.getProductBySlug(slug),

          apiService.getCustomerProfile(),
          apiService.getThemeSettings().catch(() => null),
        ])

        if (!isMounted) return

        if (!prodData) {
          setError(null)
          setLoading(false)
          return
        }

        setProduct(prodData)

        if (custData) setCustomer(custData)
        if (theme) setThemeSettings(theme)

        // Only accept plans returned for this product.
        const plans = prodData.plans || []
        const def =
          plans.find((p: ProductPlan) => p.id === requestedPlanId) ||
          plans.find((p: ProductPlan) => p.is_default) ||
          plans[0] ||
          null
        setSelectedPlan(def)

        const title =
          prodData.seo?.meta_title ||
          prodData.meta_title ||
          [prodData.title_fa, getSiteBrandName()].join(' | ')
        const description =
          prodData.seo?.meta_description ||
          prodData.meta_description ||
          prodData.description_fa ||
          prodData.title_fa
        const image =
          prodData.seo?.og_image_url ||
          prodData.og_image_url ||
          prodData.image_url ||
          prodData.banner_url ||
          prodData.icon_url
        const price = offer(prodData, def).effectivePrice
        writeMetadata({
          title,
          description,
          image,
          type: 'product',
          schema: {
            '@type': 'Product',
            name: prodData.title_fa,
            description,
            image: absolute(image),
            offers:
              price > 0
                ? {
                    '@type': 'Offer',
                    price: Math.round(price * 10),
                    priceCurrency: 'IRR',
                    availability: unavailable(prodData)
                      ? 'https://schema.org/OutOfStock'
                      : 'https://schema.org/InStock',
                  }
                : undefined,
          },
        })
      } catch {
        if (isMounted) {
          setError('خطا در بارگذاری مشخصات محصول')
        }
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    loadData()

    return () => {
      isMounted = false
    }
  }, [slug, attempt, requestedPlanId])

  // Brand Icon helper
  const isOutOfStock = !product || unavailable(product)
  const [, refreshExpiry] = useState(0)
  useEffect(() => {
    if (!product?.flash_sale_end_at) return
    const end = Date.parse(product.flash_sale_end_at)
    let timer: ReturnType<typeof setTimeout>
    function schedule() {
      const remaining = end - Date.now()
      if (remaining > 0)
        timer = setTimeout(schedule, Math.min(remaining, 2147483647))
      else refreshExpiry((n) => n + 1)
    }
    schedule()
    return () => clearTimeout(timer)
  }, [product?.flash_sale_end_at])
  const shouldShowNoticeModal = () => {
    if (!product?.pre_purchase_notice) return false
    if (
      product.pre_purchase_notice_mode !== 'modal_confirm' &&
      product.pre_purchase_notice_mode !== 'both'
    )
      return false
    try {
      const snoozeExpiry = localStorage.getItem(
        `anahix_notice_snooze_${product.id}`,
      )
      if (snoozeExpiry && Number(snoozeExpiry) > Date.now()) return false
      if (sessionStorage.getItem(`anahix_notice_snooze_${product.id}`))
        return false
    } catch {}
    return true
  }

  // Handle Add to Cart
  const handleAddToCart = () => {
    if (!product || isOutOfStock) return
    if (shouldShowNoticeModal()) {
      setPendingNoticeAction('add')
      setIsNoticeModalOpen(true)
      return
    }
    executeAddToCart()
  }

  const executeAddToCart = () => {
    if (!product) return
    cartStore.addItem(
      { ...product, price_toman: offer(product, selectedPlan).effectivePrice },
      1,
      selectedPlan || undefined,
    )
    setAddedToast(true)
    setTimeout(() => setAddedToast(false), 3000)
    setIsNoticeModalOpen(false)
  }

  // Handle in-place quantity changes
  const handleQuantityChange = (newQty: number) => {
    if (!product) return
    if (newQty <= 0) {
      cartStore.removeItem(product.id, selectedPlan?.id)
    } else {
      cartStore.updateQuantity(product.id, newQty, selectedPlan?.id)
    }
  }

  // Handle Instant Buy (Add and open cart drawer)
  const handleInstantBuy = () => {
    if (!product || isOutOfStock) return
    if (!apiService.isCustomerLoggedIn()) {
      warning(
        'نیاز به ورود به حساب کاربری',
        'برای خرید آنی و نهایی‌سازی سفارش، لطفاً ابتدا وارد حساب کاربری خود شوید یا ثبت‌نام کنید.',
      )
      setIsAuthOpen(true)
      return
    }
    if (shouldShowNoticeModal()) {
      setPendingNoticeAction('buy')
      setIsNoticeModalOpen(true)
      return
    }
    executeInstantBuy()
  }

  const executeInstantBuy = () => {
    if (!product) return
    cartStore.addItem(
      { ...product, price_toman: offer(product, selectedPlan).effectivePrice },
      1,
      selectedPlan || undefined,
    )
    setIsCartOpen(true)
    setIsNoticeModalOpen(false)
  }

  // Handle checkout submission inside cart
  const handleOrdered = (newOrder: Order) => {
    if (
      newOrder.payment_platform === 'balance' &&
      !['PENDING_PAYMENT', 'FAILED', 'REFUNDED'].includes(newOrder.status)
    ) {
      if (setBalance) {
        setBalance((prev) => Math.max(0, prev - newOrder.amount_toman))
      }
      if (customer) {
        setCustomer((prev) =>
          prev
            ? {
                ...prev,
                balance_toman: Math.max(
                  0,
                  prev.balance_toman - newOrder.amount_toman,
                ),
              }
            : null,
        )
      }
    }

    onOrderCreated(newOrder)
    setSuccessOrderModal(newOrder)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
        <Header
          activeOrdersCount={orders.filter(isActiveOrder).length}
          onOpenCart={() => setIsCartOpen(true)}
        />
        <main className="flex-1 max-w-7xl mx-auto px-4 py-24 w-full flex items-center justify-center">
          <LoadingState
            message="در حال بارگذاری صفحه اختصاصی محصول..."
            subMessage="دریافت اطلاعات پلن‌ها، قیمت‌های زنده و جدول مقایسه"
            size="lg"
            minHeight="40vh"
          />
        </main>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
        <Header
          activeOrdersCount={orders.filter(isActiveOrder).length}
          onOpenCart={() => setIsCartOpen(true)}
        />
        <main className="flex-1 max-w-xl mx-auto px-4 py-16 w-full text-center">
          <div className="rounded-surface border border-border/80 bg-card p-8 sm:p-10 shadow-surface space-y-4">
            {error && (
              <button
                type="button"
                className="rounded-control bg-primary text-primary-foreground px-4 py-2"
                onClick={() => retry((n) => n + 1)}
              >
                تلاش دوباره
              </button>
            )}
            <div className="w-14 h-14 rounded-control bg-secondary text-brand border border-border/60 flex items-center justify-center mx-auto shadow-xs">
              <Package className="h-7 w-7 text-brand" />
            </div>
            <h2 className="text-lg sm:text-xl font-black text-foreground">
              {error ? 'بارگذاری محصول انجام نشد' : 'محصول مورد نظر یافت نشد'}
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed max-w-sm mx-auto">
              {error ||
                'آدرس این سرویس نامعتبر است یا ممکن است این محصول از کاتالوگ فروشگاه برداشته شده باشد.'}
            </p>
            <div className="pt-2">
              <Link
                to="/"
                className="h-10 px-5 rounded-control bg-primary hover:bg-primary-hover text-primary-foreground font-black text-xs shadow-control transition-all duration-motion active:scale-[0.98] inline-flex items-center gap-2 cursor-pointer"
              >
                <ArrowRight className="h-4 w-4" />
                <span>بازگشت به ویترین اصلی فروشگاه</span>
              </Link>
            </div>
          </div>
        </main>
      </div>
    )
  }

  const {
    effectivePrice,
    originalPrice,
    discountPercent: savingsPercent,
  } = offer(product, selectedPlan)
  const savingsToman = (originalPrice ?? effectivePrice) - effectivePrice
  const comparison =
    (!!product.comparison_table?.columns?.length &&
      !!product.comparison_table.features.length) ||
    !!(
      product.comparison_json?.trim() &&
      !product.comparison_json.trim().startsWith('{')
    )
  const guide =
    !!product.activation_guide?.length ||
    !!(product.guide_json?.trim() && !product.guide_json.trim().startsWith('['))
  const instructions =
    product.instructions?.trim() &&
    !['default', 'hide', 'none'].includes(product.instructions.trim())
  const stock = stockLabel(product)
  const description =
    product.description_fa?.trim() || product.description?.trim()
  const delivery = deliveryLabel(product)
  const eta = timing(product, selectedPlan)
  const required = requirements(product)
  const days = selectedPlan?.duration_days || product.duration_days
  const duration =
    selectedPlan?.duration_text?.trim() ||
    (days && days > 0 ? `${toPersianDigits(days)} روز` : '')
  const warranty =
    product.warranty_text?.trim() || product.supplier_warranty?.trim()
  const details = [
    { label: 'روش دریافت', value: delivery, icon: Package },
    {
      label: 'زمان تحویل',
      value: eta === 'اعلام نشده' ? '' : eta,
      icon: Clock,
    },
    { label: 'مدت اعتبار', value: duration, icon: Calendar },
    { label: 'ضمانت', value: warranty, icon: ShieldCheck },
    {
      label: 'ساعت ارائه خدمت',
      value:
        (selectedPlan?.delivery_type || product.delivery_type) !== 'instant'
          ? product.operating_hours?.trim()
          : '',
      icon: Clock,
    },
    {
      label: 'اطلاعات موردنیاز',
      value: required === 'اطلاعات لازم اعلام نشده است' ? '' : required,
      icon: Lock,
    },
  ].filter((row) => row.value)
  const links = [
    ['product-options', isOutOfStock ? 'وضعیت موجودی' : 'قیمت و خرید'],
    ['comparison', comparison ? 'مقایسه' : ''],
    ['activation', guide ? 'راهنمای فعال‌سازی' : ''],
    ['faq', product.faqs?.length ? 'پرسش‌ها' : ''],
    ['instructions', instructions ? 'توضیحات تکمیلی' : ''],
    ['reviews', 'نظرات'],
  ]
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans transition-colors duration-200">
      <Header
        activeOrdersCount={orders.filter(isActiveOrder).length}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {!isCartOpen &&
        !isAuthOpen &&
        !isNoticeModalOpen &&
        !isStockAlertOpen && (
          <aside
            aria-label="خلاصه خرید"
            data-glass="floating"
            className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between bg-card border-t border-border px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:hidden"
          >
            <strong className="text-sm min-w-0 [overflow-wrap:anywhere]">
              {isOutOfStock
                ? product.out_of_stock_text || 'ناموجود'
                : `${formatToman(effectivePrice)} تومان`}
            </strong>
            <a
              href="#product-options"
              className="h-11 px-3 shrink-0 inline-flex items-center rounded-control bg-primary text-primary-foreground font-bold text-xs"
            >
              {isOutOfStock ? 'اطلاع از موجودی' : 'انتخاب و خرید'}
            </a>
          </aside>
        )}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-28 lg:pb-6 w-full space-y-5 sm:space-y-8 [overflow-wrap:anywhere]">
        {/* Unified Breadcrumb Navigation */}
        <Breadcrumb
          items={[
            {
              label: product.group_title_fa || 'محصولات',
              to:
                product.category_slug || product.category
                  ? `/category/${product.category_slug || product.category}`
                  : '/category/all',
            },
            {
              label: product.title_fa,
            },
          ]}
        />
        <nav aria-label="بخش‌های محصول" className="flex flex-wrap gap-2">
          {links.map(([id, label]) =>
            label ? (
              <a
                key={id}
                href={`#${id}`}
                className={`rounded-control border px-3 py-2.5 text-xs font-semibold ${id === 'product-options' ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-muted'}`}
              >
                {label}
              </a>
            ) : null,
          )}
        </nav>
        <section
          aria-labelledby="product-heading"
          className="grid grid-cols-1 lg:grid-cols-12 items-start gap-5 xl:gap-7"
        >
          <div
            data-glass="surface"
            className="min-w-0 lg:col-span-7 rounded-surface border border-border/80 bg-card p-3 sm:p-5 shadow-surface space-y-4"
          >
            <div className="space-y-2">
              <ProductGallery key={product.id} product={product} />
            </div>
            <div className="px-1 space-y-3">
              <h1
                id="product-heading"
                className="text-xl sm:text-2xl xl:text-3xl font-black leading-relaxed"
              >
                <bdi>{product.title_fa}</bdi>
              </h1>
              {product.title_en?.trim() &&
                product.title_en.trim() !== product.title_fa.trim() && (
                  <p
                    className="text-sm text-muted-foreground font-latin text-right"
                    dir="ltr"
                  >
                    {product.title_en}
                  </p>
                )}
              <div className="flex flex-wrap gap-2 items-center text-xs font-semibold empty:hidden">
                {product.is_shared && (
                  <span className="bg-secondary rounded-control px-2 py-1">
                    اشتراکی
                  </span>
                )}
                {product.show_sales_count && (product.sales_count ?? 0) > 0 && (
                  <span>
                    {product.sales_count?.toLocaleString('fa-IR')} فروش
                  </span>
                )}
                <ProductBadges raw={product.badges_json} />
              </div>
              {description && (
                <p
                  dir="auto"
                  className="text-start text-sm sm:text-base leading-7 whitespace-pre-line [unicode-bidi:plaintext]"
                >
                  {description}
                </p>
              )}
              {!!product.features?.length && (
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t text-sm leading-6">
                  {[...new Set(product.features)].map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check
                        aria-hidden
                        className="size-4 text-brand mt-1 shrink-0"
                      />
                      <bdi>{feat}</bdi>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          <aside
            id="product-options"
            aria-label="قیمت و شرایط خرید"
            data-glass="surface"
            className="min-w-0 lg:col-span-5 rounded-surface border border-border/80 bg-card p-4 sm:p-5 xl:p-6 shadow-surface space-y-4 scroll-mt-24"
          >
            <h2 className="font-black text-lg">پیش از خرید</h2>
            {selectedPlan &&
              product.plans?.length === 1 &&
              selectedPlan.title !== product.title_fa && (
                <p className="font-bold text-sm">
                  <bdi>{selectedPlan.title}</bdi>
                </p>
              )}
            {/* Plan Options Selector Grid (Rendered ONLY if product has multiple plans configured in admin) */}
            {product.plans && product.plans.length > 1 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-black text-foreground flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-brand" />
                    <span>انتخاب پلن</span>
                  </span>
                  <span className="text-[11px] text-muted-foreground font-sans">
                    {toPersianDigits(product.plans.length)} گزینه
                  </span>
                </div>

                <div className="space-y-2.5 pt-1">
                  {product.plans.map((plan) => {
                    const isSelected = selectedPlan?.id === plan.id
                    return (
                      <button
                        key={plan.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedPlan(plan)}
                        className={`w-full p-3.5 rounded-control border text-right duration-motion ease-motion transition-colors flex flex-wrap items-center justify-between gap-3 cursor-pointer ${
                          isSelected
                            ? 'border-brand bg-brand/5 shadow-control'
                            : 'border-border/60 bg-card hover:bg-muted/40 hover:border-border/80'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <div
                            className={`size-4.5 shrink-0 rounded-full border flex items-center justify-center transition-colors ${
                              isSelected
                                ? 'border-brand bg-primary text-primary-foreground shadow-xs'
                                : 'border-muted-foreground/40 bg-muted/20'
                            }`}
                          >
                            {isSelected && <Check className="h-2.5 w-2.5" />}
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-xs sm:text-sm text-foreground">
                                {plan.title}
                              </span>
                              {plan.badge && (
                                <span
                                  className={`px-2 py-0.5 rounded-control text-[10px] font-black transition-colors ${
                                    isSelected
                                      ? 'bg-brand text-primary-foreground shadow-xs'
                                      : 'bg-muted text-muted-foreground border border-border/40'
                                  }`}
                                >
                                  {plan.badge}
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-muted-foreground block mt-1">
                              {[
                                plan.duration_text?.trim() ||
                                  (plan.duration_days > 0
                                    ? `${toPersianDigits(plan.duration_days)} روز`
                                    : ''),
                                timing(product, plan),
                              ]
                                .filter(
                                  (value) => value && value !== 'اعلام نشده',
                                )
                                .join(' · ')}
                            </span>
                          </div>
                        </div>

                        <div className="text-left max-w-full">
                          {!!plan.original_price_toman &&
                            plan.original_price_toman > plan.price_toman && (
                              <div className="text-[11px] text-muted-foreground line-through font-sans font-medium">
                                {formatToman(plan.original_price_toman)}
                              </div>
                            )}
                          <div className="font-black text-sm text-foreground font-sans tracking-tight">
                            {formatToman(plan.price_toman)}{' '}
                            <span className="text-[10px] font-normal text-muted-foreground font-sans">
                              تومان
                            </span>
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            <div className="space-y-3" aria-live="polite">
              {details.length > 0 && (
                <dl className="divide-y divide-border/60 text-sm leading-6">
                  {details.map(({ label, value, icon: Icon }) => (
                    <div
                      key={label}
                      className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-2"
                    >
                      <dt className="inline-flex items-center gap-2 text-muted-foreground">
                        <Icon aria-hidden className="size-4 shrink-0" />
                        {label}
                      </dt>
                      <dd className="font-semibold min-w-0 whitespace-pre-line">
                        <bdi>{value}</bdi>
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
              {!!selectedPlan?.features?.length && (
                <ul className="text-sm space-y-1 list-disc ps-5">
                  {[...new Set(selectedPlan.features)].map((feature) => (
                    <li key={feature}>
                      <bdi>{feature}</bdi>
                    </li>
                  ))}
                </ul>
              )}
              <div
                data-product-price=""
                className="space-y-2 rounded-control bg-muted/60 border border-border/70 p-3 sm:p-4"
              >
                <div className="flex items-center justify-between flex-wrap gap-2 text-sm font-semibold">
                  <span>مبلغ قابل پرداخت</span>
                  {stock && (
                    <span className="inline-flex min-w-0 items-center gap-1.5 text-xs font-bold rounded-control border border-emerald-600/25 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 px-2 py-1">
                      <CheckCircle2 aria-hidden className="size-4 shrink-0" />
                      <bdi>{stock}</bdi>
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-baseline gap-2">
                  {savingsToman > 0 && (
                    <>
                      <del className="text-sm text-muted-foreground">
                        {formatToman(originalPrice ?? 0)}
                      </del>
                      <span className="text-xs font-bold text-brand">
                        {toPersianDigits(savingsPercent)}٪ تخفیف
                      </span>
                    </>
                  )}
                  <div className="ms-auto font-bold text-sm">
                    <strong className="text-xl sm:text-2xl tabular-nums">
                      {formatToman(effectivePrice)}
                    </strong>{' '}
                    تومان
                  </div>
                </div>
              </div>
            </div>

            {/* Actions: In-Place Quantity Counter or Buy Buttons (Graphite System) */}
            <div className="space-y-2 pt-1">
              {/* Inline Pre-Purchase Notice */}
              {product.pre_purchase_notice &&
                (product.pre_purchase_notice_mode === 'inline' ||
                  product.pre_purchase_notice_mode === 'both') && (
                  <div className="p-3.5 rounded-surface border border-amber-500/30 bg-amber-500/5 space-y-2 text-right mb-3">
                    <div className="flex items-center gap-1.5 text-amber-500 font-bold text-xs">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>نکات مهم قبل از خرید و شرایط فعال‌سازی:</span>
                    </div>
                    <div className="text-xs text-muted-foreground leading-relaxed">
                      <MarkdownRenderer content={product.pre_purchase_notice} />
                    </div>
                  </div>
                )}

              {(() => {
                if (isOutOfStock) {
                  return (
                    <div className="p-4 rounded-surface border border-rose-500/30 bg-rose-500/5 text-center space-y-2.5">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-control bg-rose-500/10 text-rose-500 font-bold text-xs">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>
                          {product.out_of_stock_text?.trim() || 'ناموجود'}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        متاسفانه موجودی این سرویس به اتمام رسیده است و در حال
                        حاضر امکان ثبت سفارش وجود ندارد.
                      </p>
                      <button
                        type="button"
                        onClick={() => setIsStockAlertOpen(true)}
                        className="w-full h-11 rounded-control bg-brand hover:bg-brand/90 text-brand-foreground font-black text-xs shadow-control flex items-center justify-center gap-2 cursor-pointer duration-motion active:scale-[0.98]"
                      >
                        <Bell className="w-4 h-4" />
                        <span>موجود شد به من اطلاع بده</span>
                      </button>
                    </div>
                  )
                }

                const currentCartItem = cart.items.find(
                  (item) =>
                    String(item.product.id) === String(product.id) &&
                    (selectedPlan
                      ? item.plan?.id === selectedPlan.id
                      : !item.plan),
                )
                const currentQuantity = currentCartItem
                  ? currentCartItem.quantity
                  : 0

                if (currentQuantity > 0) {
                  return (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-2.5 rounded-control bg-muted/40 border border-border/40 text-xs">
                        <span className="font-bold text-foreground">
                          تعداد در سبد خرید:
                        </span>
                        <QuantitySelector
                          value={currentQuantity}
                          onChange={handleQuantityChange}
                          size="md"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => setIsCartOpen(true)}
                        className="w-full h-11 rounded-control bg-primary hover:bg-primary-hover text-primary-foreground font-black text-xs sm:text-sm duration-motion ease-motion active:scale-[0.98] shadow-control flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <span>
                          تکمیل سفارش و تسویه‌حساب (
                          {toPersianDigits(currentQuantity)} عدد)
                        </span>
                        <ArrowLeft className="h-4 w-4" />
                      </button>
                    </div>
                  )
                }

                return (
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={handleInstantBuy}
                      className="w-full h-11 rounded-control bg-primary hover:bg-primary-hover text-primary-foreground font-black text-xs sm:text-sm duration-motion ease-motion active:scale-[0.98] shadow-control flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Zap className="h-4 w-4" />
                      <span>خرید و تسویه‌حساب</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleAddToCart}
                      className="w-full h-10 rounded-control border border-border/60 bg-card hover:bg-muted text-foreground font-bold text-xs duration-motion ease-motion active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors"
                    >
                      <ShoppingCart className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>افزودن به سبد خرید</span>
                    </button>
                  </div>
                )
              })()}

              {addedToast && (
                <div className="p-2.5 rounded-control bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-center text-xs font-bold flex items-center justify-center gap-1.5 animate-in fade-in">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>پلن مورد نظر به سبد خرید افزوده شد!</span>
                </div>
              )}
            </div>

            {themeSettings?.support_telegram?.trim() && (
              <a
                className="inline-flex w-full items-center justify-center gap-2 text-sm text-brand hover:underline min-h-10"
                href={supportUrl(themeSettings.support_telegram)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <TelegramIcon className="size-4" />
                ارتباط با پشتیبانی
              </a>
            )}
          </aside>
        </section>
        {product.plans && product.plans.length > 1 && (
          <BuyingGuide
            product={product}
            selected={selectedPlan}
            onSelect={setSelectedPlan}
          />
        )}

        {/* SECTION 2: COMPARISON MATRIX TABLE */}
        {comparison && (
          <ScrollReveal>
            <section
              id="comparison"
              className="scroll-mt-24 rounded-surface border border-border/80 bg-card p-4 sm:p-8 space-y-6 shadow-surface"
            >
              <div className="text-right space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-brand bg-brand/10 px-3 py-1 rounded-control border border-brand/20">
                  <Table className="h-3.5 w-3.5" />
                  <span>بررسی فنی و تفاوت پلن‌ها</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-foreground">
                  جدول مقایسه قابلیت‌ها و نسخه‌های مختلف
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  ویژگی‌ها را کنار هم بررسی کنید.
                </p>
              </div>

              {product.comparison_json &&
              !product.comparison_json.trim().startsWith('{') ? (
                <div className="p-4 rounded-surface border border-border/60 bg-muted/20">
                  <MarkdownRenderer content={product.comparison_json} />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-xs">
                    <thead className="border-b border-border">
                      <tr>
                        <th className="p-4 font-bold text-muted-foreground w-1/3">
                          ویژگی / قابلیت
                        </th>
                        {product.comparison_table?.columns.map((col) => (
                          <th
                            key={col.key}
                            className={`p-4 text-center rounded-control transition ${
                              col.highlight
                                ? 'bg-secondary/90 text-foreground font-black'
                                : 'text-foreground'
                            }`}
                          >
                            <div className="space-y-1">
                              {col.badge && (
                                <span className="inline-block px-2.5 py-0.5 rounded-control text-[10px] font-black bg-primary text-primary-foreground shadow-xs">
                                  {col.badge}
                                </span>
                              )}
                              <div className="font-black text-sm">
                                {col.title}
                              </div>
                              {col.subtitle && (
                                <div className="text-[10px] text-muted-foreground font-normal">
                                  {col.subtitle}
                                </div>
                              )}
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {product.comparison_table?.features.map((feat) => (
                        <tr
                          key={feat.name}
                          className="hover:bg-muted/30 transition"
                        >
                          <td className="p-4 font-bold text-foreground">
                            {feat.name}
                          </td>
                          {product.comparison_table?.columns.map((col) => {
                            const val = feat.values[col.key] ?? '-'
                            return (
                              <td
                                key={`${feat.name}-${col.key}`}
                                className={`p-4 text-center ${
                                  col.highlight
                                    ? 'bg-muted/30 font-bold text-foreground'
                                    : 'text-muted-foreground'
                                }`}
                              >
                                {val === 'فعال' || val === 'نامحدود' ? (
                                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold">
                                    <Check className="h-4 w-4" />
                                    <span>{val}</span>
                                  </span>
                                ) : val === 'غیرفعال' || val === 'ندارد' ? (
                                  <span className="text-muted-foreground/60">
                                    {val}
                                  </span>
                                ) : (
                                  <span>{val}</span>
                                )}
                              </td>
                            )
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </ScrollReveal>
        )}

        {guide && (
          <ScrollReveal>
            <section
              id="activation"
              className="scroll-mt-24 rounded-surface border border-border/80 bg-card p-4 sm:p-8 space-y-6 shadow-surface"
            >
              <div className="text-right space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-brand bg-brand/10 px-3 py-1 rounded-control border border-brand/20">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>راهنمای گام‌به‌گام تحویل</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-foreground">
                  مراحل فعال‌سازی و آموزش استفاده پس از خرید
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  راهنمای استفاده از {product.title_fa}
                </p>
              </div>

              {product.guide_json &&
              !product.guide_json.trim().startsWith('[') ? (
                <div className="p-4 rounded-surface border border-border/60 bg-muted/20">
                  <MarkdownRenderer content={product.guide_json} />
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {product.activation_guide?.map((step) => (
                    <div
                      key={step.step_number}
                      className="p-5 rounded-surface border border-border/60 bg-muted/20 space-y-3 relative overflow-hidden group hover:border-brand/40 transition-all"
                    >
                      <div className="flex items-center justify-between">
                        <span className="h-8 w-8 rounded-control bg-secondary text-brand border border-border/60 font-black text-xs flex items-center justify-center shadow-control">
                          {step.step_number}
                        </span>
                        <span className="text-[11px] font-bold text-muted-foreground font-mono">
                          مرحله {step.step_number}
                        </span>
                      </div>

                      {step.image_url && (
                        <img
                          src={step.image_url}
                          alt={step.title}
                          loading="lazy"
                          className="rounded-control w-full h-auto"
                        />
                      )}
                      <h4 className="font-bold text-sm text-foreground">
                        {step.title}
                      </h4>

                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {step.description}
                      </p>

                      {step.tip && (
                        <div className="p-2.5 rounded-control bg-card border border-border/60 text-[11px] text-muted-foreground flex items-start gap-1.5 leading-relaxed">
                          <HelpCircle className="h-3.5 w-3.5 text-brand shrink-0 mt-0.5" />
                          <span>{step.tip}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </ScrollReveal>
        )}

        {/* SECTION 4: FREQUENTLY ASKED QUESTIONS (FAQ) */}
        {product.faqs && product.faqs.length > 0 && (
          <ScrollReveal>
            <section
              id="faq"
              className="scroll-mt-24 rounded-surface border border-border/80 bg-card p-4 sm:p-8 space-y-6 shadow-surface"
            >
              <div className="text-right space-y-1">
                <h3 className="text-xl sm:text-2xl font-black text-foreground">
                  سوالات متداول خریداران {product.title_fa}
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  پاسخ پرسش‌ها را پیش از خرید بررسی کنید.
                </p>
              </div>

              <Accordion
                items={product.faqs.map((faq, idx) => ({
                  id: `pdp-faq-${idx}`,
                  title: faq.question,
                  content: faq.answer,
                }))}
                defaultOpenId="pdp-faq-0"
              />
            </section>
          </ScrollReveal>
        )}

        {instructions && product.instructions && (
          <section
            id="instructions"
            className="rounded-surface border bg-card p-5 scroll-mt-24"
          >
            <h2 className="mb-4 font-bold">توضیحات تکمیلی</h2>
            <MarkdownRenderer content={product.instructions} />
          </section>
        )}
        <section id="reviews" className="scroll-mt-24">
          <ProductReviewsSection product={product} customer={customer} />
        </section>
        <RelatedProducts key={product.id} product={product} />
      </main>

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        customer={customer}
        onOrdered={handleOrdered}
      />

      {/* Pre-Purchase Notice Modal */}
      {isNoticeModalOpen && product && (
        <PrePurchaseNoticeModal
          isOpen={isNoticeModalOpen}
          product={product}
          plan={selectedPlan}
          onConfirm={executeInstantBuy}
          onClose={() => setIsNoticeModalOpen(false)}
        />
      )}

      {/* Post-Purchase Order Success & Fulfillment Modal */}
      <OrderSuccessModal
        isOpen={Boolean(successOrderModal)}
        order={successOrderModal}
        onClose={() => setSuccessOrderModal(null)}
      />

      {/* Stock Alert Modal */}
      {product && (
        <StockAlertModal
          isOpen={isStockAlertOpen}
          onClose={() => setIsStockAlertOpen(false)}
          product={product}
          planTitle={selectedPlan?.title}
        />
      )}

      {/* Customer Auth Modal for Gated Instant Buy Action */}
      <AuthModal
        isOpen={isAuthOpen}
        initialMode="login"
        onClose={() => setIsAuthOpen(false)}
        onSuccess={() => {
          setIsAuthOpen(false)
          if (product) {
            cartStore.addItem(
              {
                ...product,
                price_toman: offer(product, selectedPlan).effectivePrice,
              },
              1,
              selectedPlan || undefined,
            )
            setIsCartOpen(true)
          }
        }}
      />
    </div>
  )
}
