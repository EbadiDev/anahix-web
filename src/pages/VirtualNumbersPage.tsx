import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coins,
  Copy,
  Flame,
  Gamepad2,
  Globe,
  HelpCircle,
  Loader2,
  Mail,
  MessageCircle,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Sparkles,
  TrendingDown,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react'
import type React from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { CartDrawer } from '../components/CartDrawer'
import { Header } from '../components/Header'
import { LoadingState } from '../components/vibefarsi/LoadingState'
import { useNotification } from '../components/vibefarsi/NotificationContext'
import { QuantitySelector } from '../components/vibefarsi/QuantitySelector'
import { SearchInput } from '../components/vibefarsi/SearchInput'
import { CountryFlag, localizeCountry } from '../components/virtual/CountryFlag'
import { ServiceBrandIcon } from '../components/virtual/ServiceBrandIcon'
import { getErrorCode, VN_ERROR_CODES } from '../lib/apiError'
import { cartStore, useCart } from '../lib/cartStore'
import { useDialogFocus } from '../lib/useDialogFocus'
import { apiService } from '../services/api'
import type {
  CustomerProfile,
  Product,
  ProductPlan,
  VirtualNumberCountry,
  VirtualNumberOrder,
  VirtualNumberService,
} from '../types'
import { usePayments } from '../usePayments'

import { formatToman, toPersianDigits } from '../utils/formatters'

// Country Aliases for flexible searching (e.g. آمریکا, امریکا, USA, usa, ایالات متحده)
const COUNTRY_SEARCH_ALIASES: Record<string, string[]> = {
  usa: [
    'آمریکا',
    'امریکا',
    'امريكا',
    'usa',
    'us',
    'united states',
    'ایالات متحده',
    'ایالات متحده آمریکا',
    'ایالات متحده امریکا',
    'یو اس ای',
  ],
  england: [
    'انگلستان',
    'انگلیس',
    'بریتانیا',
    'uk',
    'united kingdom',
    'england',
    'gb',
    'great britain',
  ],
  russia: ['روسیه', 'روسيه', 'russia', 'ru'],
  germany: ['آلمان', 'المان', 'germany', 'de'],
  france: ['فرانسه', 'france', 'fr'],
  canada: ['کانادا', 'كانادا', 'canada', 'ca'],
  turkey: ['ترکیه', 'تركيه', 'turkey', 'tr'],
  netherlands: ['هلند', 'netherlands', 'nl'],
  sweden: ['سوئد', 'sweden', 'se'],
  poland: ['لهستان', 'poland', 'pl'],
  uae: ['امارات', 'دبی', 'دوبی', 'uae', 'united arab emirates'],
  brazil: ['برزیل', 'brazil', 'br'],
  india: ['هند', 'هندوستان', 'india', 'in'],
  indonesia: ['اندونزی', 'indonesia', 'id'],
  malaysia: ['مالزی', 'malaysia', 'my'],
  philippines: ['فیلیپین', 'philippines', 'ph'],
  ukraine: ['اوکراین', 'اكراين', 'ukraine', 'ua'],
  kazakhstan: ['قزاقستان', 'kazakhstan', 'kz'],
  uzbekistan: ['ازبکستان', 'uzbekistan', 'uz'],
}

function matchCountrySearch(c: VirtualNumberCountry, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true

  const countryEn = c.country.toLowerCase()
  const countryFa = c.country_name_fa?.toLowerCase() || ''
  const code = c.country_code?.toLowerCase() || ''

  if (countryEn.includes(q) || countryFa.includes(q) || code.includes(q)) {
    return true
  }

  // Alias dictionary lookup
  for (const [key, aliases] of Object.entries(COUNTRY_SEARCH_ALIASES)) {
    const isThisCountry =
      countryEn === key ||
      countryEn.includes(key) ||
      aliases.some((a) => countryFa.includes(a))

    if (isThisCountry) {
      if (aliases.some((alias) => alias.includes(q) || q.includes(alias))) {
        return true
      }
    }
  }

  return false
}

const SERVICE_CATEGORY_TABS: {
  id: string
  label: string
  icon: React.ComponentType<{ className?: string }>
}[] = [
  { id: 'all', label: 'همه سرویس‌ها', icon: Globe },
  { id: 'popular', label: 'محبوب‌ترین‌ها', icon: Flame },
  { id: 'ai', label: 'هوش مصنوعی', icon: Sparkles },
  { id: 'social', label: 'پیام‌رسان و شبکه‌های اجتماعی', icon: MessageCircle },
  { id: 'cloud', label: 'ایمیل و اکانت‌های ابری', icon: Mail },
  { id: 'crypto', label: 'ارز دیجیتال و مالی', icon: Coins },
  { id: 'gaming', label: 'گیمینگ و استریم', icon: Gamepad2 },
  { id: 'shopping', label: 'تاکسی، خرید و سفر', icon: ShoppingBag },
]

const stockFormat = new Intl.NumberFormat('fa-IR')
function isPurchasable(op: VirtualNumberCountry['operators'][number]) {
  return op.count > 0 && op.price_toman > 0
}
export const VirtualNumbersPage: React.FC = () => {
  const { success, error } = useNotification()
  const { items: cartItems, removeItem, updateQuantity } = useCart()

  // Cart state
  const [isCartOpen, setIsCartOpen] = useState(false)
  const { walletEnabled } = usePayments()
  const [customer, setCustomer] = useState<CustomerProfile | null>(null)

  // Services & Countries from live API
  const [services, setServices] = useState<VirtualNumberService[]>([])
  const [servicesFailed, setServicesFailed] = useState(false)
  const [servicesLoading, setServicesLoading] = useState(true)

  // Step state: null means Step 1 (Browse Services), otherwise Step 2 (Countries for selectedService)
  const [selectedService, setSelectedService] =
    useState<VirtualNumberService | null>(null)
  const [countries, setCountries] = useState<VirtualNumberCountry[]>([])
  const [countriesLoading, setCountriesLoading] = useState(false)

  // Search & filter states
  const [serviceLimit, setServiceLimit] = useState(12)
  const resetList = () => {
    setSelectedService(null)
    setServiceLimit(12)
  }
  const [serviceSearch, setServiceSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [retry, setRetry] = useState(0)
  const [onlyAvailable, setOnlyAvailable] = useState(false)
  const tabs = useMemo(() => {
    const counts = new Map<string, number>()
    for (const service of services) {
      const key = service.category?.trim()
      if (key) counts.set(key, (counts.get(key) || 0) + 1)
    }
    const popular = services.filter((s) => s.is_popular).length
    return [
      { id: 'all', label: 'همه سرویس‌ها', icon: Globe, count: services.length },
      ...(popular
        ? [{ id: 'popular', label: 'محبوب‌ترین‌ها', icon: Flame, count: popular }]
        : []),
      ...Array.from(counts, ([key, count]) => {
        const meta = SERVICE_CATEGORY_TABS.find((t) => t.id === key)
        return {
          id: `cat:${key}`,
          label: meta?.label || key,
          icon: meta?.icon || Globe,
          count,
        }
      }),
    ]
  }, [services])

  // Category horizontal scroll controls & state
  const categoryScrollRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  const checkCategoryScroll = () => {
    if (!categoryScrollRef.current) return
    const { scrollLeft, scrollWidth, clientWidth } = categoryScrollRef.current
    const maxScroll = scrollWidth - clientWidth
    const absScroll = Math.abs(scrollLeft)
    // In RTL, scrollLeft can be negative or positive depending on engine
    setCanScrollLeft(absScroll < maxScroll - 8)
    setCanScrollRight(absScroll > 8)
  }

  const scrollCategories = (direction: 'left' | 'right') => {
    if (!categoryScrollRef.current) return
    const delta = direction === 'left' ? -280 : 280
    categoryScrollRef.current.scrollBy({ left: delta, behavior: 'smooth' })
  }

  useEffect(() => {
    checkCategoryScroll()
    const el = categoryScrollRef.current
    if (el) {
      el.addEventListener('scroll', checkCategoryScroll)
      window.addEventListener('resize', checkCategoryScroll)
      return () => {
        el.removeEventListener('scroll', checkCategoryScroll)
        window.removeEventListener('resize', checkCategoryScroll)
      }
    }
  }, [tabs])

  const [countrySearch, setCountrySearch] = useState('')
  const [countryStockFilter, setCountryStockFilter] = useState<
    'all' | 'in_stock'
  >('all')
  const [countrySort, setCountrySort] = useState<
    'default' | 'price_asc' | 'price_desc' | 'stock_desc'
  >('default')

  // Pagination / Chunked rendering state
  const [visibleCount, setVisibleCount] = useState<number>(18)

  // Selected operator state for each country (countryCode -> operatorName)
  const [selectedOperators, setSelectedOperators] = useState<
    Record<string, string>
  >({})

  // Active Order / Checkout
  const [buyingCountry, setBuyingCountry] =
    useState<VirtualNumberCountry | null>(null)
  const [customerPhone, setCustomerPhone] = useState('')
  const [buyLoading, setBuyLoading] = useState(false)
  const [buyError, setBuyError] = useState<string | null>(null)

  const dialog = useDialogFocus(Boolean(buyingCountry))
  const purchaseOp = buyingCountry?.operators.find(
    (op) =>
      op.operator ===
      (selectedOperators[buyingCountry.country] ||
        buyingCountry.default_operator),
  )
  // Live order tracking
  const [activeOrder, setActiveOrder] = useState<VirtualNumberOrder | null>(
    () => {
      const list = apiService.getCustomerVirtualOrders()
      return (
        list.find((o) => o.status === 'PENDING' || o.status === 'RECEIVED') ||
        null
      )
    },
  )
  const [copiedPhone, setCopiedPhone] = useState(false)
  const [copiedCode, setCopiedCode] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [finishing, setFinishing] = useState(false)

  // Load Services from live backend
  const loadServices = async () => {
    setServicesLoading(true)
    try {
      const list = await apiService.getVirtualServices()
      setServices(list)
      setServicesFailed(false)
    } catch {
      setServicesFailed(true)
    } finally {
      setServicesLoading(false)
    }
  }

  useEffect(() => {
    loadServices()
    apiService.getCustomerProfile().then((p) => {
      if (p) setCustomer(p)
    })
  }, [])

  // When a service is selected, fetch countries & operator pricing from live provider
  useEffect(() => {
    if (!selectedService) {
      setCountries([])
      return
    }

    let isMounted = true
    setCountriesLoading(true)
    setCountrySearch('')
    setVisibleCount(18)

    apiService
      .getVirtualCountries(selectedService.slug)
      .then((countryList) => {
        if (!isMounted) return
        setCountries(countryList.map(localizeCountry))

        // Initialize default operator selections
        const initialOps: Record<string, string> = {}
        for (const c of countryList) {
          const available = c.operators.filter(isPurchasable)
          initialOps[c.country] =
            available.find((op) => op.operator === c.default_operator)
              ?.operator ||
            available[0]?.operator ||
            c.default_operator ||
            c.operators[0]?.operator
        }
        setSelectedOperators(initialOps)
      })
      .catch(() => {
        if (!isMounted) return
        setCountries([])
      })
      .finally(() => {
        if (isMounted) setCountriesLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [selectedService, retry])

  const [offline, setOffline] = useState(false)
  const [remaining, setRemaining] = useState(
    activeOrder?.seconds_remaining ?? 0,
  )
  useEffect(() => {
    if (!activeOrder) return
    const end = Date.now() + 1000 * activeOrder.seconds_remaining
    const tick = () =>
      setRemaining(Math.max(0, Math.ceil((end - Date.now()) / 1000)))
    tick()
    const timer = setInterval(tick, 1000)
    return () => clearInterval(timer)
  }, [activeOrder])
  const orderId = activeOrder?.id
  const status = activeOrder?.status
  useEffect(() => {
    if (
      !orderId ||
      cancelling ||
      finishing ||
      (status !== 'PENDING' && status !== 'RECEIVED')
    )
      return
    let stopped = false
    let timer: ReturnType<typeof setTimeout>
    const poll = async () => {
      try {
        const updated = await apiService.getVirtualOrderDetail(orderId)
        if (stopped) return
        setOffline(false)
        setActiveOrder(updated)
        apiService.updateCustomerVirtualOrder(updated)
      } catch {
        if (!stopped) setOffline(true)
      } finally {
        if (!stopped) timer = setTimeout(poll, 2000)
      }
    }
    timer = setTimeout(poll, 2000)
    return () => {
      stopped = true
      clearTimeout(timer)
    }
  }, [orderId, status, cancelling, finishing])
  // Filtered Services List (Category + Search query)
  const filteredServices = useMemo(() => {
    const q = serviceSearch.trim().toLowerCase()
    return services.filter((s) => {
      if (onlyAvailable && !(s.total_qty > 0)) return false
      if (selectedCategory === 'popular' && !s.is_popular) return false
      if (
        selectedCategory.startsWith('cat:') &&
        s.category?.trim() !== selectedCategory.slice(4)
      )
        return false

      if (!q) return true
      return (
        s.slug.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.name_fa.toLowerCase().includes(q)
      )
    })
  }, [services, serviceSearch, selectedCategory, onlyAvailable])

  // Filtered & Sorted Countries List
  const filteredCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase()
    let list = [...countries]

    if (countryStockFilter === 'in_stock') {
      list = list.filter((c) => c.operators.some(isPurchasable))
    }

    if (q) {
      list = list.filter((c) => matchCountrySearch(c, q))
    }

    // Apply Sorting: price_asc, price_desc, stock_desc, default
    if (countrySort === 'price_asc') {
      list.sort((a, b) => a.cheapest_price_toman - b.cheapest_price_toman)
    } else if (countrySort === 'price_desc') {
      list.sort((a, b) => b.cheapest_price_toman - a.cheapest_price_toman)
    } else if (countrySort === 'stock_desc') {
      list.sort((a, b) => b.total_stock - a.total_stock)
    }

    return list
  }, [countries, countrySearch, countryStockFilter, countrySort])

  // Chunked countries to render for high performance without DOM lag
  const displayedCountries = useMemo(() => {
    return filteredCountries.slice(0, visibleCount)
  }, [filteredCountries, visibleCount])

  // Helper to query quantity of a specific virtual number in cart
  const getCartItemQuantity = (
    serviceSlug: string,
    countryKey: string,
    operatorName: string,
  ) => {
    const pid = `vn-${serviceSlug}-${countryKey}-${operatorName}`
    const found = cartItems.find((it) => String(it.product.id) === pid)
    return found ? found.quantity : 0
  }

  // Handle increasing, decreasing, or deleting item from cart
  const handleQuantityChange = (
    country: VirtualNumberCountry,
    newQty: number,
    operatorOverride?: string,
  ) => {
    if (!selectedService) return
    const op =
      operatorOverride ||
      selectedOperators[country.country] ||
      country.default_operator
    const pid = `vn-${selectedService.slug}-${country.country}-${op}`
    if (newQty <= 0) {
      removeItem(pid)
    } else {
      const existing = cartItems.find((it) => String(it.product.id) === pid)
      if (existing) {
        updateQuantity(pid, newQty)
      } else {
        handleAddToCart(country, op)
      }
    }
  }

  // Add virtual number to cart
  const handleAddToCart = (
    country: VirtualNumberCountry,
    operatorOverride?: string,
  ) => {
    if (!selectedService) return

    const op =
      operatorOverride ||
      selectedOperators[country.country] ||
      country.default_operator
    const opObj = country.operators.find((o) => o.operator === op)
    if (!opObj || !isPurchasable(opObj)) return
    const price = opObj.price_toman

    const vnProduct: Product = {
      id: `vn-${selectedService.slug}-${country.country}-${op}`,
      title: `شماره مجازی ${selectedService.name_fa} (${country.country_name_fa})`,
      title_fa: `شماره مجازی ${selectedService.name_fa} (${country.country_name_fa})`,
      slug: `vn-${selectedService.slug}-${country.country}`,
      category: 'virtual_number',
      price_toman: price,
      base_cost_usd: opObj.cost_usd,
      delivery_mode: 'INSTANT_DELIVERY',
      delivery_type: 'instant',
      cover_image:
        country.flag_url ||
        `https://flagcdn.com/w40/${country.country_code || 'un'}.png`,
      stock: opObj.count,
      is_active: true,
      description: `شماره مجازی اختصاصی سرویس ${selectedService.name_fa} برای کشور ${country.country_name_fa} (اپراتور ${op})`,
      tags: [selectedService.slug, country.country, op, 'virtual_number'],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    } as any

    const vnPlan: ProductPlan = {
      id: op,
      title: `اپراتور ${op}`,
      duration_days: 1,
      duration_text: 'دریافت پیامک یکبار مصرف (۱۵ دقیقه)',
      price_toman: price,
      is_default: true,
      features: [`دریافت آنی پیامک تایید برای ${selectedService.name_fa}`],
    }

    cartStore.addItem(vnProduct, 1, vnPlan)
    success(
      'به سبد خرید اضافه شد',
      `شماره مجازی ${selectedService.name_fa} (${country.country_name_fa} - ${op}) با موفقیت به سبد خرید افزوده شد.`,
    )
    setBuyingCountry(null)
  }

  // Handle instant buy
  const handleConfirmPurchase = async (
    country: VirtualNumberCountry,
    operatorOverride?: string,
  ) => {
    if (!selectedService || !walletEnabled) return

    const op =
      operatorOverride ||
      selectedOperators[country.country] ||
      country.default_operator

    if (
      !country.operators.some(
        (item) => item.operator === op && isPurchasable(item),
      )
    )
      return
    setBuyLoading(true)
    setBuyError(null)

    try {
      const order = await apiService.buyVirtualNumber({
        country: country.country,
        service: selectedService.slug,
        operator: op,
        customer_phone: customerPhone,
      })
      setActiveOrder(order)
      apiService.saveCustomerVirtualOrder(order)
      setBuyingCountry(null)
      success(
        'شماره مجازی با موفقیت صادر شد',
        `شماره ${order.phone} آماده دریافت پیامک است.`,
      )
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err: any) {
      const code = getErrorCode(err)
      const msg = err?.message || 'خطا در صدور شماره مجازی'
      setBuyError(msg)
      // Live stock/price drifted upstream: refresh countries and operators.
      if (
        code === VN_ERROR_CODES.OPERATOR_UNAVAILABLE ||
        code === VN_ERROR_CODES.PRICE_CHANGED ||
        code === VN_ERROR_CODES.PROVIDER_UNAVAILABLE
      ) {
        setRetry((n) => n + 1)
      }
      const title =
        code === VN_ERROR_CODES.INSUFFICIENT_WALLET
          ? 'موجودی کیف پول کافی نیست'
          : code === VN_ERROR_CODES.PROVIDER_FAILED ||
              code === VN_ERROR_CODES.PROVIDER_BALANCE_LOW ||
              code === VN_ERROR_CODES.PROVIDER_NOT_CONFIGURED ||
              code === VN_ERROR_CODES.PROVIDER_UNAVAILABLE
            ? 'خطا در سامانه شماره مجازی'
            : 'خطا در خرید شماره'
      error(title, msg)
    } finally {
      setBuyLoading(false)
    }
  }

  const handleCancelOrder = async () => {
    if (!activeOrder) return
    setCancelling(true)
    try {
      await apiService.cancelVirtualOrder(activeOrder.id)
      const updated = await apiService.getVirtualOrderDetail(activeOrder.id)
      setActiveOrder(updated)
      apiService.updateCustomerVirtualOrder(updated)
      if (updated.status === 'CANCELED')
        success('سفارش لغو شد', 'وضعیت بازگشت وجه را در کیف پول بررسی کنید.')
    } catch (err: any) {
      const msg = err?.message || 'عملیات لغو انجام نشد'
      error(
        getErrorCode(err) === VN_ERROR_CODES.ORDER_INVALID_STATE
          ? 'وضعیت سفارش تغییر کرده است'
          : 'خطا در لغو سفارش',
        msg,
      )
      // Sync latest status if the order state drifted.
      try {
        const updated = await apiService.getVirtualOrderDetail(activeOrder.id)
        setActiveOrder(updated)
        apiService.updateCustomerVirtualOrder(updated)
      } catch {
        // ignore refresh failure
      }
    } finally {
      setCancelling(false)
    }
  }

  const handleFinishOrder = async () => {
    if (!activeOrder) return
    setFinishing(true)
    try {
      await apiService.finishVirtualOrder(activeOrder.id)
      const updated = await apiService.getVirtualOrderDetail(activeOrder.id)
      setActiveOrder(updated)
      apiService.updateCustomerVirtualOrder(updated)
      if (updated.status === 'FINISHED')
        success('سفارش تکمیل شد', 'از خرید شما سپاسگزاریم.')
    } catch (err: any) {
      error('تکمیل سفارش انجام نشد', err?.message || 'دوباره تلاش کنید.')
    } finally {
      setFinishing(false)
    }
  }

  const handleCopyPhone = async () => {
    if (!activeOrder?.phone) return
    try {
      await navigator.clipboard.writeText(activeOrder.phone)
    } catch {
      error('کپی انجام نشد', 'متن را انتخاب و دستی کپی کنید.')
      return
    }
    setCopiedPhone(true)
    success('شماره تلفن کپی شد', activeOrder.phone)
    setTimeout(() => setCopiedPhone(false), 2000)
  }

  const handleCopyCode = async () => {
    if (!activeOrder?.sms_code) return
    try {
      await navigator.clipboard.writeText(activeOrder.sms_code)
    } catch {
      error('کپی انجام نشد', 'متن را انتخاب و دستی کپی کنید.')
      return
    }
    setCopiedCode(true)
    success('کد پیامک کپی شد', '')
    setTimeout(() => setCopiedCode(false), 2000)
  }

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-background text-foreground transition-colors font-sans"
    >
      <Header onOpenCart={() => setIsCartOpen(true)} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">
        {/* ACTIVE ORDER WORKBENCH (Pinned Live OTP Receiver) */}
        {activeOrder && (
          <section className="relative overflow-hidden rounded-surface bg-card border border-brand/50 p-5 sm:p-7 shadow-surface duration-motion ease-motion transition-all">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-border/60">
              <div className="flex items-center gap-3">
                <span className="flex h-3.5 w-3.5 relative">
                  <span
                    className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                      activeOrder.status === 'RECEIVED'
                        ? 'bg-emerald-400'
                        : activeOrder.status === 'PENDING'
                          ? 'bg-brand'
                          : 'bg-muted-foreground'
                    }`}
                  />
                  <span
                    className={`relative inline-flex rounded-full h-3.5 w-3.5 ${
                      activeOrder.status === 'RECEIVED'
                        ? 'bg-emerald-500'
                        : activeOrder.status === 'PENDING'
                          ? 'bg-brand'
                          : 'bg-muted-foreground'
                    }`}
                  />
                </span>
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-foreground flex items-center gap-2">
                    شماره مجازی
                    <span className="text-xs font-mono px-2 py-0.5 rounded-control bg-muted text-foreground border border-border/60">
                      #{activeOrder.order_no}
                    </span>
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {offline && (
                      <span role="status">
                        ارتباط قطع شد. در حال تلاش دوباره…{' '}
                      </span>
                    )}
                    سرویس {activeOrder.service_name_fa} •{' '}
                    {activeOrder.country_name_fa} {activeOrder.country_flag}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 flex-wrap">
                <div className="flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-control bg-muted/60 border border-border/60 text-foreground font-latin">
                  <Clock className="w-3.5 h-3.5 text-brand" />
                  <span>
                    زمان باقی‌مانده:{' '}
                    {toPersianDigits(Math.floor(remaining / 60))}:
                    {toPersianDigits(
                      (remaining % 60).toString().padStart(2, '0'),
                    )}
                  </span>
                </div>

                {activeOrder.status === 'PENDING' && (
                  <button
                    type="button"
                    onClick={handleCancelOrder}
                    disabled={cancelling}
                    className="h-8 px-3 rounded-control text-xs font-bold text-destructive hover:bg-destructive/10 border border-destructive/30 duration-motion ease-motion active:scale-[0.98] cursor-pointer disabled:opacity-50"
                  >
                    {cancelling ? 'در حال لغو...' : 'لغو سفارش و استرداد وجه'}
                  </button>
                )}

                {activeOrder.status === 'RECEIVED' && (
                  <button
                    type="button"
                    onClick={handleFinishOrder}
                    disabled={finishing}
                    className="h-8 px-3 rounded-control text-xs font-bold bg-primary hover:bg-primary-hover text-primary-foreground duration-motion ease-motion active:scale-[0.98] shadow-control cursor-pointer"
                  >
                    {finishing ? 'در حال ثبت...' : 'تکمیل و پایان'}
                  </button>
                )}
              </div>
            </div>

            {/* Phone & OTP Display */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-5">
              {/* Phone Display Box */}
              <div className="rounded-control border border-border/60 bg-muted/20 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>شماره تلفن اختصاصی شما:</span>
                  <span className="font-bold text-foreground">
                    {activeOrder.country_name_fa}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <div
                    dir="ltr"
                    className="font-mono text-xl sm:text-2xl font-black tracking-wider text-foreground"
                  >
                    {activeOrder.phone}
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyPhone}
                    className="h-8 px-3 rounded-control bg-primary hover:bg-primary-hover text-primary-foreground font-black text-xs duration-motion ease-motion active:scale-[0.98] shadow-control flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedPhone ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedPhone ? 'کپی شد' : 'کپی شماره'}</span>
                  </button>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  شماره را در فیلد ورود یا ثبت‌نام سرویس وارد کرده و دکمه ارسال
                  پیامک را بزنید.
                </p>
              </div>

              {/* SMS Code Display Box */}
              <div
                className={`rounded-control border p-4 transition-all flex flex-col justify-center ${
                  activeOrder.sms_code
                    ? 'border-emerald-500/50 bg-emerald-500/10 shadow-control'
                    : 'border-dashed border-border/80 bg-muted/10'
                }`}
              >
                {activeOrder.sms_code ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" />
                        پیامک تایید دریافت شد!
                      </span>
                      <span className="text-[11px] text-muted-foreground font-mono">
                        SMS OTP
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <div
                        dir="ltr"
                        className="font-mono text-3xl font-black text-foreground tracking-widest"
                      >
                        {activeOrder.sms_code}
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyCode}
                        className="h-8 px-3 rounded-control bg-primary hover:bg-primary-hover text-primary-foreground font-black text-xs duration-motion ease-motion active:scale-[0.98] shadow-control flex items-center gap-1.5 cursor-pointer"
                      >
                        {copiedCode ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copiedCode ? 'کپی شد' : 'کپی کد'}</span>
                      </button>
                    </div>
                    {activeOrder.sms_text && (
                      <div
                        className="text-xs text-muted-foreground p-2 rounded-control bg-muted/40 font-mono text-left"
                        dir="ltr"
                      >
                        {activeOrder.sms_text}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="py-2 text-center space-y-2">
                    <div className="inline-flex items-center justify-center p-2 rounded-control bg-brand/10 text-brand animate-pulse">
                      <Loader2 className="w-4 h-4 animate-spin" />
                    </div>
                    <div className="text-xs font-bold text-foreground">
                      در حال گوش دادن به پیامک‌های دریافتی...
                    </div>
                    <p className="text-[11px] text-muted-foreground max-w-sm mx-auto">
                      به محض ارسال پیامک توسط اپلیکیشن، کد تایید به‌طور خودکار در
                      اینجا نمایش داده می‌شود.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        <section className="max-w-5xl mx-auto space-y-4">
          <div className="flex flex-wrap gap-2 items-baseline justify-between">
            <h1 className="text-xl sm:text-2xl font-black">خرید شماره مجازی</h1>
            <p className="text-sm text-muted-foreground">
              سرویس را باز کنید و کشور و اپراتور را انتخاب کنید.
            </p>
          </div>
          {/* Category Filter Tabs with High-Contrast Badges & Scroll Controls (Numberland Standard) */}
          <div className="relative group/tabs">
            {/* Left Scroll Chevron Button & Fade Mask */}
            <div
              className={`absolute left-0 top-0 bottom-0 z-10 flex items-center pr-3 pl-1 bg-gradient-to-r from-background via-background/90 to-transparent transition-opacity duration-200 ${
                canScrollLeft
                  ? 'opacity-100 pointer-events-auto'
                  : 'opacity-0 pointer-events-none'
              }`}
            >
              <button
                type="button"
                onClick={() => scrollCategories('left')}
                className="w-7 h-7 rounded-full bg-card border border-border/80 text-foreground flex items-center justify-center shadow-control hover:bg-muted transition-all cursor-pointer hover:scale-105 active:scale-95"
                aria-label="اسکرول به چپ"
                title="مشاهده سایر دسته‌ها"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>

            {/* Right Scroll Chevron Button & Fade Mask */}
            <div
              className={`absolute right-0 top-0 bottom-0 z-10 flex items-center pl-3 pr-1 bg-gradient-to-l from-background via-background/90 to-transparent transition-opacity duration-200 ${
                canScrollRight
                  ? 'opacity-100 pointer-events-auto'
                  : 'opacity-0 pointer-events-none'
              }`}
            >
              <button
                type="button"
                onClick={() => scrollCategories('right')}
                className="w-7 h-7 rounded-full bg-card border border-border/80 text-foreground flex items-center justify-center shadow-control hover:bg-muted transition-all cursor-pointer hover:scale-105 active:scale-95"
                aria-label="اسکرول به راست"
                title="مشاهده دسته‌های قبل"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Category Pills Scroll Container */}
            <div
              ref={categoryScrollRef}
              onScroll={checkCategoryScroll}
              className="flex items-center gap-1.5 overflow-x-auto pb-1 px-1 scrollbar-none scroll-smooth"
            >
              {tabs.map((tab) => {
                const IconComponent = tab.icon
                const isActive = selectedCategory === tab.id
                const count = tab.count

                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      resetList()
                      setSelectedCategory(tab.id)
                    }}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-control text-xs font-bold whitespace-nowrap transition-all duration-motion ease-motion active:scale-[0.98] cursor-pointer shrink-0 ${
                      isActive
                        ? 'bg-primary text-primary-foreground shadow-control font-black ring-1 ring-primary/40'
                        : 'border border-border/60 bg-card hover:bg-muted text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <IconComponent className="w-3.5 h-3.5 shrink-0" />
                    <span>{tab.label}</span>
                    {count > 0 && (
                      <span
                        className={`text-[11px] px-2 py-0.5 rounded-full font-bold font-latin transition-all shadow-xs shrink-0 ${
                          isActive
                            ? 'bg-primary-foreground text-primary font-black ring-1 ring-black/10'
                            : 'bg-muted text-foreground border border-border/80 font-bold'
                        }`}
                      >
                        {toPersianDigits(count)}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            {/* Visual hint indicator for scrollable container */}
            {canScrollLeft && (
              <div className="flex items-center justify-end gap-1 pt-1.5 text-[10px] text-muted-foreground/80 font-medium sm:hidden">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-brand animate-ping" />
                <span>اسکرول به چپ برای مشاهده سایر دسته‌بندی‌ها ←</span>
              </div>
            )}
          </div>

          {/* Search Input Bar */}
          <div className="p-3 sm:p-4 rounded-surface border border-border/60 bg-card shadow-surface flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:max-w-md">
              <SearchInput
                value={serviceSearch}
                onChange={(q) => {
                  resetList()
                  setServiceSearch(q)
                }}
                ariaLabel="جستجوی سرویس"
                placeholder="نام فارسی یا انگلیسی سرویس"
              />
            </div>

            <label className="flex gap-2 items-center text-xs py-2">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => {
                  resetList()
                  setOnlyAvailable(e.target.checked)
                }}
              />
              فقط موجود
            </label>
            <div role="status" className="text-xs text-muted-foreground">
              نمایش{' '}
              <span className="font-bold text-foreground">
                {toPersianDigits(
                  Math.min(serviceLimit, filteredServices.length),
                )}
              </span>{' '}
              از {toPersianDigits(filteredServices.length)} سرویس
            </div>
          </div>

          {/* Service accordion */}
          {servicesLoading ? (
            <LoadingState message="در حال بارگذاری لیست زنده سرویس‌ها..." />
          ) : !services.length ? (
            <div className="text-center py-8">
              <p>
                {servicesFailed
                  ? 'دریافت سرویس‌ها ناموفق بود. دوباره تلاش کنید.'
                  : 'فعلاً سرویسی برای نمایش وجود ندارد.'}
              </p>
              <button
                type="button"
                className="rounded-control mt-3 border px-4 py-2"
                onClick={loadServices}
              >
                تلاش دوباره
              </button>
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="py-16 text-center space-y-2 rounded-surface border border-border/60 bg-card p-8">
              <HelpCircle className="w-8 h-8 text-muted-foreground mx-auto" />
              <p className="text-sm font-bold text-foreground">
                سرویسی مطابق با فیلتر انتخابی یافت نشد.
              </p>
              <button
                type="button"
                onClick={() => {
                  resetList()
                  setSelectedCategory('all')
                  setServiceSearch('')
                  setOnlyAvailable(false)
                }}
                className="text-xs font-bold text-brand hover:underline pt-2 cursor-pointer"
              >
                پاک کردن فیلترها
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredServices.slice(0, serviceLimit).map((service) => {
                const open = selectedService?.slug === service.slug
                return (
                  <article
                    key={service.slug}
                    className={`min-w-0 rounded-surface border bg-card ${open ? 'border-brand/60 shadow-surface' : 'border-border hover:border-brand/40'}`}
                  >
                    <h2>
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={(e) => {
                          if (open) {
                            setSelectedService(null)
                            return
                          }
                          const button = e.currentTarget
                          setCountries([])
                          setCountriesLoading(true)
                          setSelectedOperators({})
                          setSelectedService(service)
                          requestAnimationFrame(() => {
                            if (button.getBoundingClientRect().top < 96)
                              button.scrollIntoView({ block: 'start' })
                          })
                        }}
                        className={`scroll-mt-24 w-full rounded-surface grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-2 sm:gap-4 px-3 py-3 sm:px-5 text-right focus-visible:ring-2 focus-visible:ring-primary ${open ? 'bg-brand/5 text-brand' : 'hover:bg-muted/40'}`}
                      >
                        <ServiceBrandIcon
                          slug={service.slug}
                          iconUrl={
                            service.icon?.startsWith('http') ||
                            service.icon?.startsWith('/')
                              ? service.icon
                              : undefined
                          }
                          size={22}
                          className="size-9 sm:size-11"
                        />
                        <span className="min-w-0">
                          <span className="block font-black text-sm sm:text-base [overflow-wrap:anywhere]">
                            {service.name_fa || service.name}
                          </span>
                          <span className="block text-xs text-muted-foreground font-latin truncate">
                            {service.name_fa && service.name_fa !== service.name
                              ? service.name
                              : null}
                          </span>
                        </span>
                        <span className="flex flex-col sm:flex-row-reverse sm:items-center sm:gap-8 text-xs text-left">
                          <span className="sm:w-36 font-bold">
                            {service.min_price_toman > 0 &&
                            service.total_qty !== 0
                              ? `از ${formatToman(service.min_price_toman)} تومان`
                              : null}
                          </span>
                          <span className="text-muted-foreground">
                            {service.total_qty > 0
                              ? `${stockFormat.format(service.total_qty)} شماره`
                              : service.total_qty === 0
                                ? 'ناموجود'
                                : 'استعلام موجودی'}
                          </span>
                        </span>
                        <ChevronDown
                          className={`size-4 text-brand transition-transform ${open ? 'rotate-180' : ''}`}
                        />
                      </button>
                    </h2>
                    {open && selectedService && (
                      <div className="border-t p-2 sm:p-4 space-y-3">
                        {/* Country Filters: Search, Stock, and Price Sorting */}
                        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 p-2 rounded-surface border border-border/60 bg-card shadow-surface duration-motion ease-motion">
                          {/* Search within countries */}
                          <div className="relative flex-1 max-w-md">
                            <SearchInput
                              value={countrySearch}
                              ariaLabel="جستجوی کشور"
                              placeholder="نام کشور یا کد آن"
                              onChange={(q) => {
                                setCountrySearch(q)
                                setVisibleCount(18)
                              }}
                            />
                          </div>

                          {/* Filters & Sorting Toolbar */}
                          <div className="flex flex-wrap items-center gap-2">
                            {/* Stock filter pill */}
                            <div className="flex items-center gap-1 bg-muted/40 p-1 rounded-control border border-border/40">
                              <button
                                type="button"
                                onClick={() => {
                                  setCountryStockFilter('all')
                                  setVisibleCount(18)
                                }}
                                className={`text-xs px-2.5 py-1.5 rounded-control font-bold duration-motion ease-motion transition-all cursor-pointer ${
                                  countryStockFilter === 'all'
                                    ? 'bg-primary text-primary-foreground font-black shadow-control'
                                    : 'text-muted-foreground hover:text-foreground'
                                }`}
                              >
                                همه ({toPersianDigits(countries.length)})
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setCountryStockFilter('in_stock')
                                  setVisibleCount(18)
                                }}
                                className={`text-xs px-2.5 py-1.5 rounded-control font-bold duration-motion ease-motion transition-all cursor-pointer ${
                                  countryStockFilter === 'in_stock'
                                    ? 'bg-primary text-primary-foreground font-black shadow-control'
                                    : 'text-muted-foreground hover:text-foreground'
                                }`}
                              >
                                فقط موجود
                              </button>
                            </div>

                            {/* Price & Stock Sorting Pills */}
                            <div className="flex items-center gap-1 bg-muted/40 p-1 rounded-control border border-border/40">
                              <button
                                type="button"
                                onClick={() => {
                                  setCountrySort('default')
                                  setVisibleCount(18)
                                }}
                                className={`text-xs px-2.5 py-1.5 rounded-control font-bold duration-motion ease-motion transition-all cursor-pointer ${
                                  countrySort === 'default'
                                    ? 'bg-primary text-primary-foreground font-black shadow-control'
                                    : 'text-muted-foreground hover:text-foreground'
                                }`}
                                title="مرتب‌سازی پیشنهادی"
                              >
                                پیشنهادی
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setCountrySort('price_asc')
                                  setVisibleCount(18)
                                }}
                                className={`text-xs px-2.5 py-1.5 rounded-control font-bold duration-motion ease-motion flex items-center gap-1 transition-all cursor-pointer ${
                                  countrySort === 'price_asc'
                                    ? 'bg-primary text-primary-foreground font-black shadow-control'
                                    : 'text-muted-foreground hover:text-foreground'
                                }`}
                                title="مرتب‌سازی از ارزان‌ترین به گران‌ترین"
                              >
                                <TrendingDown className="w-3.5 h-3.5" />
                                <span>ارزان به گران</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setCountrySort('price_desc')
                                  setVisibleCount(18)
                                }}
                                className={`text-xs px-2.5 py-1.5 rounded-control font-bold duration-motion ease-motion flex items-center gap-1 transition-all cursor-pointer ${
                                  countrySort === 'price_desc'
                                    ? 'bg-primary text-primary-foreground font-black shadow-control'
                                    : 'text-muted-foreground hover:text-foreground'
                                }`}
                                title="مرتب‌سازی از گران‌ترین به ارزان‌ترین"
                              >
                                <TrendingUp className="w-3.5 h-3.5" />
                                <span>گران به ارزان</span>
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Country Cards Grid with Live Flags & Progressive Pagination */}
                        {countriesLoading ? (
                          <LoadingState message="در حال استعلام قیمت و موجودی زنده اپراتورها..." />
                        ) : !countries.length ? (
                          <div className="text-center py-8">
                            <p>فهرست کشورها در دسترس نیست.</p>
                            <button
                              type="button"
                              className="mt-3 border px-4 py-2 rounded-control"
                              onClick={() => setRetry((n) => n + 1)}
                            >
                              تلاش دوباره
                            </button>
                          </div>
                        ) : filteredCountries.length === 0 ? (
                          <div className="py-16 text-center space-y-2 rounded-surface border border-border/60 bg-card p-8">
                            <HelpCircle className="w-8 h-8 text-muted-foreground mx-auto" />
                            <p className="text-sm font-bold text-foreground">
                              کشوری با این مشخصات یافت نشد.
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-6">
                            <div className="grid gap-2">
                              {displayedCountries.map((c) => {
                                const currentOpName =
                                  selectedOperators[c.country] ||
                                  c.default_operator
                                const activeOp = c.operators.find(
                                  (op) => op.operator === currentOpName,
                                )
                                const isAvailable =
                                  activeOp && isPurchasable(activeOp)

                                return (
                                  <div
                                    key={c.country}
                                    data-glass="interactive"
                                    className="min-w-0 p-3 rounded-control border bg-card grid gap-3 md:grid-cols-[1fr_1.25fr_1.15fr] md:items-center md:gap-6"
                                  >
                                    {/* Country Flag & Title */}
                                    <div className="flex items-center flex-wrap justify-between gap-3">
                                      <div className="flex items-center gap-3 min-w-0">
                                        <CountryFlag
                                          country={c.country}
                                          countryCode={c.country_code}
                                          flagUrl={c.flag_url}
                                          countryFlag={c.country_flag}
                                        />
                                        <div className="min-w-0">
                                          <h3 className="text-sm font-black text-foreground [overflow-wrap:anywhere]">
                                            {c.country_name_fa}
                                          </h3>
                                          <span className="text-[11px] text-muted-foreground font-latin block">
                                            {c.country}
                                          </span>
                                        </div>
                                      </div>

                                      <span className="inline-flex flex-wrap items-center gap-1.5 rounded-full px-2.5 py-1 text-xs text-muted-foreground bg-muted border border-border">
                                        کل کشور{' '}
                                        <bdi className="font-bold text-foreground tabular-nums">
                                          {stockFormat.format(c.total_stock)}
                                        </bdi>
                                      </span>
                                    </div>
                                    <div className="space-y-2">
                                      {c.operators.length > 1 ? (
                                        <>
                                          <label
                                            htmlFor={`tier-${c.country}`}
                                            className="text-xs text-muted-foreground"
                                          >
                                            انتخاب اپراتور
                                          </label>
                                          <div className="relative">
                                            <select
                                              data-glass="field"
                                              id={`tier-${c.country}`}
                                              aria-label="انتخاب اپراتور"
                                              value={currentOpName}
                                              onChange={(e) => {
                                                const value = e.target.value
                                                setSelectedOperators(
                                                  (prev) => ({
                                                    ...prev,
                                                    [c.country]: value,
                                                  }),
                                                )
                                              }}
                                              className="w-full min-h-11 rounded-control border pr-3 pl-8 text-sm text-foreground appearance-none cursor-pointer"
                                            >
                                              {c.operators.map((op) => (
                                                <option
                                                  key={op.operator}
                                                  value={op.operator}
                                                >
                                                  {'\u2066'}
                                                  {op.operator}
                                                  {'\u2069'} ·{' '}
                                                  {isPurchasable(op)
                                                    ? `${stockFormat.format(op.count)} عدد`
                                                    : 'ناموجود'}
                                                </option>
                                              ))}
                                            </select>
                                            <ChevronDown className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                          </div>
                                        </>
                                      ) : (
                                        <div className="flex justify-between gap-2 flex-wrap text-sm">
                                          اپراتور{' '}
                                          <bdi className="font-latin">
                                            {activeOp?.operator || '—'}
                                          </bdi>
                                        </div>
                                      )}
                                      <div
                                        aria-live="polite"
                                        aria-atomic="true"
                                        className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground"
                                      >
                                        <span>
                                          موجودی اپراتور{' '}
                                          <strong className="text-foreground tabular-nums">
                                            {stockFormat.format(
                                              activeOp?.count ?? 0,
                                            )}
                                          </strong>
                                        </span>
                                        {activeOp && activeOp.rate > 0 && (
                                          <span data-status="success">
                                            موفقیت{' '}
                                            {stockFormat.format(
                                              Math.round(activeOp.rate),
                                            )}
                                            ٪
                                          </span>
                                        )}
                                      </div>
                                    </div>

                                    {/* Price & Action Buttons */}
                                    <div className="pt-3 border-t md:pt-0 md:border-0 space-y-3">
                                      <div className="flex items-center justify-between gap-2 flex-wrap">
                                        <span className="text-xs text-muted-foreground">
                                          قیمت نهایی
                                        </span>
                                        <span className="text-sm font-black text-foreground font-sans">
                                          {isAvailable
                                            ? `${formatToman(activeOp.price_toman)} تومان`
                                            : '—'}
                                        </span>
                                      </div>

                                      <div className="grid grid-cols-2 gap-2 [&_button]:justify-center">
                                        {(() => {
                                          const itemQty = getCartItemQuantity(
                                            selectedService.slug,
                                            c.country,
                                            currentOpName,
                                          )

                                          if (itemQty > 0) {
                                            return (
                                              <QuantitySelector
                                                value={itemQty}
                                                max={Math.min(
                                                  99,
                                                  isAvailable
                                                    ? activeOp.count
                                                    : 0,
                                                )}
                                                onChange={(newQty) =>
                                                  handleQuantityChange(
                                                    c,
                                                    newQty,
                                                    currentOpName,
                                                  )
                                                }
                                                size="sm"
                                                className="h-9"
                                              />
                                            )
                                          }

                                          return (
                                            <button
                                              type="button"
                                              disabled={!isAvailable}
                                              onClick={() =>
                                                handleAddToCart(
                                                  c,
                                                  currentOpName,
                                                )
                                              }
                                              className={`min-h-11 px-2 rounded-control text-xs font-bold duration-motion ease-motion active:scale-[0.98] transition-all flex items-center gap-1 border ${
                                                isAvailable
                                                  ? 'border-border/80 bg-muted/40 hover:bg-muted text-foreground cursor-pointer shadow-xs'
                                                  : 'border-border/40 bg-muted/20 text-muted-foreground cursor-not-allowed opacity-50'
                                              }`}
                                              title="افزودن به سبد خرید"
                                            >
                                              <ShoppingCart className="w-3.5 h-3.5" />
                                              <span>افزودن</span>
                                            </button>
                                          )
                                        })()}

                                        <button
                                          type="button"
                                          disabled={!isAvailable}
                                          onClick={() => {
                                            setBuyError(null)
                                            setBuyingCountry(c)
                                          }}
                                          className={`min-h-11 px-2 rounded-control text-xs font-black duration-motion ease-motion active:scale-[0.98] transition-all flex items-center gap-1.5 shadow-control ${
                                            isAvailable
                                              ? 'bg-primary hover:bg-primary-hover text-primary-foreground cursor-pointer'
                                              : 'bg-muted text-muted-foreground cursor-not-allowed opacity-50'
                                          }`}
                                        >
                                          <Smartphone className="w-3.5 h-3.5" />
                                          <span>
                                            {isAvailable
                                              ? 'خرید آنی'
                                              : 'ناموجود'}
                                          </span>
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                )
                              })}
                            </div>

                            {/* Progressive Loading ("بارگذاری بیشتر") to prevent DOM overload */}
                            {filteredCountries.length > visibleCount && (
                              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setVisibleCount((prev) => prev + 18)
                                  }
                                  className="h-10 px-6 rounded-control bg-primary hover:bg-primary-hover text-primary-foreground font-black text-xs duration-motion ease-motion active:scale-[0.98] shadow-control flex items-center gap-2 cursor-pointer font-latin"
                                >
                                  <span>
                                    بارگذاری شماره‌های بیشتر (نمایش{' '}
                                    {toPersianDigits(displayedCountries.length)}{' '}
                                    از{' '}
                                    {toPersianDigits(filteredCountries.length)}{' '}
                                    کشور)
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setVisibleCount(filteredCountries.length)
                                  }
                                  className="h-10 px-5 rounded-control border border-border/60 bg-card hover:bg-muted text-xs font-bold text-foreground duration-motion ease-motion active:scale-[0.98] cursor-pointer font-latin"
                                >
                                  نمایش تمامی{' '}
                                  {toPersianDigits(filteredCountries.length)}{' '}
                                  کشور
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                )
              })}
              {serviceLimit < filteredServices.length && (
                <button
                  type="button"
                  onClick={() => setServiceLimit((n) => n + 12)}
                  className="w-full py-3 text-sm font-bold text-brand border rounded-control hover:bg-muted"
                >
                  نمایش سرویس‌های بیشتر
                </button>
              )}
            </div>
          )}
        </section>
        {/* CHECKOUT CONFIRMATION MODAL (Rendered with React Portal to document.body with z-[99999] so it 100% covers all banners & headers) */}
        {buyingCountry &&
          selectedService &&
          createPortal(
            <div
              data-glass="overlay"
              className="fixed inset-0 z-[99999] flex items-center justify-center p-4  animate-in fade-in"
              style={{ top: 0, left: 0, right: 0, bottom: 0 }}
            >
              <div
                data-glass="dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="number-confirm"
                tabIndex={-1}
                ref={dialog}
                onKeyDown={(e) => {
                  if (e.key === 'Escape' && !buyLoading) setBuyingCountry(null)
                }}
                className="w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain rounded-surface bg-card border p-4 sm:p-6 space-y-4 text-foreground"
              >
                <div className="flex items-center justify-between pb-3 border-b border-border/60">
                  <div className="flex items-center gap-2.5">
                    <CountryFlag
                      country={buyingCountry.country}
                      countryCode={buyingCountry.country_code}
                      flagUrl={buyingCountry.flag_url}
                      countryFlag={buyingCountry.country_flag}
                    />
                    <div>
                      <h3
                        id="number-confirm"
                        className="text-sm font-black text-foreground"
                      >
                        تایید خرید شماره {selectedService.name_fa}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        کشور {buyingCountry.country_name_fa} (
                        {selectedOperators[buyingCountry.country] ||
                          buyingCountry.default_operator}
                        )
                      </p>
                    </div>
                  </div>

                  <button
                    aria-label="بستن"
                    disabled={buyLoading}
                    type="button"
                    onClick={() => setBuyingCountry(null)}
                    className="p-1 rounded-control text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Order Info Summary */}
                <div className="space-y-2 text-xs bg-muted/30 p-4 rounded-control border border-border/60">
                  <div className="flex justify-between py-1">
                    <span className="text-muted-foreground">
                      سرویس درخواستی:
                    </span>
                    <span className="font-bold text-foreground">
                      {selectedService.name_fa}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-muted-foreground">کشور:</span>
                    <span className="font-bold text-foreground">
                      {buyingCountry.country_name_fa}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-muted-foreground">
                      اپراتور انتخابی:
                    </span>
                    <span className="font-mono font-bold text-brand">
                      {selectedOperators[buyingCountry.country] ||
                        buyingCountry.default_operator}
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-t border-border/60 pt-2 text-sm">
                    <span className="font-black text-foreground font-bold">
                      مبلغ قابل پرداخت:
                    </span>
                    <span className="font-black text-foreground font-sans">
                      {purchaseOp && isPurchasable(purchaseOp)
                        ? `${formatToman(purchaseOp.price_toman)} تومان`
                        : 'ناموجود'}
                    </span>
                  </div>
                </div>

                {/* Customer Phone for Receipt */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="receipt-phone"
                    className="text-xs font-bold text-foreground block"
                  >
                    شماره موبایل جهت پیگیری پیامکی (اختیاری):
                  </label>
                  <input
                    id="receipt-phone"
                    type="tel"
                    autoComplete="tel"
                    dir="ltr"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full h-10 px-3 text-xs font-mono rounded-field border border-border/60 bg-background text-foreground outline-none focus:border-brand/50 transition-colors"
                  />
                </div>

                {buyError && (
                  <div className="p-3 rounded-control bg-destructive/10 border border-destructive/30 text-xs text-destructive flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{buyError}</span>
                  </div>
                )}

                <p className="text-xs text-muted-foreground">
                  پیش از خرید، سرویس، کشور و اپراتور را بررسی کنید.
                </p>

                {/* Action Buttons: Instant Buy + Quantity Stepper / Add to Cart + Cancel */}
                <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    disabled={
                      buyLoading ||
                      !walletEnabled ||
                      !purchaseOp ||
                      !isPurchasable(purchaseOp)
                    }
                    onClick={() => handleConfirmPurchase(buyingCountry)}
                    className="w-full sm:flex-1 h-10 rounded-control bg-primary hover:bg-primary-hover text-primary-foreground text-xs font-black duration-motion ease-motion active:scale-[0.98] shadow-control  flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {buyLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>در حال صدور و دریافت شماره...</span>
                      </>
                    ) : (
                      <>
                        <Zap className="w-4 h-4" />
                        <span>
                          {walletEnabled
                            ? 'خرید و دریافت آنی شماره'
                            : 'خرید مستقیم غیرفعال است'}
                        </span>
                      </>
                    )}
                  </button>

                  {(() => {
                    const modalOp =
                      selectedOperators[buyingCountry.country] ||
                      buyingCountry.default_operator
                    const modalQty = getCartItemQuantity(
                      selectedService.slug,
                      buyingCountry.country,
                      modalOp,
                    )

                    if (modalQty > 0) {
                      return (
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                          <QuantitySelector
                            max={Math.min(99, purchaseOp?.count ?? 0)}
                            value={modalQty}
                            onChange={(newQty) =>
                              handleQuantityChange(buyingCountry, newQty)
                            }
                            size="sm"
                            className="h-10 w-full sm:w-auto"
                          />
                        </div>
                      )
                    }

                    return (
                      <button
                        type="button"
                        disabled={!purchaseOp || !isPurchasable(purchaseOp)}
                        onClick={() => handleAddToCart(buyingCountry)}
                        className="w-full sm:w-auto h-10 px-4 rounded-control border border-border/80 bg-muted/40 hover:bg-muted text-xs font-bold text-foreground flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <ShoppingCart className="w-4 h-4 text-brand" />
                        <span>افزودن به سبد</span>
                      </button>
                    )
                  })()}

                  <button
                    type="button"
                    onClick={() => setBuyingCountry(null)}
                    className="w-full sm:w-auto h-10 px-4 rounded-control border border-border/60 hover:bg-muted text-xs font-bold text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  >
                    انصراف
                  </button>
                </div>
              </div>
            </div>,
            document.body,
          )}
      </main>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        customer={customer}
      />
    </div>
  )
}
