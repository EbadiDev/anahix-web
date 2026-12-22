import {
  AlertCircle,
  ArrowLeft,
  Bell,
  Boxes,
  Clock,
  Flame,
  ShoppingCart,
  Sparkles,
  Star,
  Tag,
} from 'lucide-react'
import type React from 'react'
import { memo, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { cartStore, useCartItemQuantity } from '../lib/cartStore'
import { offer, stockLabel, unavailable } from '../lib/catalog'
import { timing } from '../lib/delivery'
import type { Product, ProductPlan } from '../types'
import { formatToman, toPersianDigits } from '../utils/formatters'
import { PrePurchaseNoticeModal } from './PrePurchaseNoticeModal'
import { DeliveryBadge, ProductArt } from './ProductIdentity'
import { StockAlertModal } from './StockAlertModal'
import { useNotification } from './vibefarsi/NotificationContext'
import { QuantitySelector } from './vibefarsi/QuantitySelector'

interface ProductCardProps {
  product: Product
  onSelect: (product: Product) => void
}

export const ProductCard: React.FC<ProductCardProps> = memo(
  ({ product, onSelect }) => {
    const { cartAdded } = useNotification()

    // Selected plan state
    const plans = product.plans || []
    const [planId, setPlanId] = useState<ProductPlan['id']>()
    const selectedPlan =
      plans.find((p) => p.id === planId) ??
      plans.find((p) => p.is_default) ??
      plans[0] ??
      null
    const stock = stockLabel(product)
    const [isNoticeOpen, setIsNoticeOpen] = useState(false)
    const [isStockAlertOpen, setIsStockAlertOpen] = useState(false)

    // Out of Stock detection
    const isOutOfStock = unavailable(product)
    const currentQuantity = useCartItemQuantity(product.id, selectedPlan?.id)

    const {
      effectivePrice,
      originalPrice,
      isFlashSaleActive,
      discountPercent,
    } = offer(product, selectedPlan)
    // Live Timer for Timed Discount
    const hasTimedDiscount = Boolean(
      isFlashSaleActive && product.flash_sale_end_at,
    )
    const targetExpiry = hasTimedDiscount
      ? new Date(product.flash_sale_end_at as string).getTime()
      : 0

    const [liveCountdown, setLiveCountdown] = useState('')

    useEffect(() => {
      if (!hasTimedDiscount || !targetExpiry) return

      const tick = () => {
        const diff = targetExpiry - Date.now()
        if (diff <= 0) {
          setLiveCountdown('پایان یافت')
          return
        }
        const h = Math.floor(diff / (1000 * 60 * 60))
        const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
        const s = Math.floor((diff % (1000 * 60)) / 1000)
        setLiveCountdown(
          `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`,
        )
      }

      tick()
      const timer = setInterval(tick, 1000)
      return () => clearInterval(timer)
    }, [hasTimedDiscount, targetExpiry])

    const handleAddToCart = () => {
      if (isOutOfStock) return

      // Pre-Purchase Notice interceptor check
      if (
        product.pre_purchase_notice &&
        (product.pre_purchase_notice_mode === 'modal_confirm' ||
          product.pre_purchase_notice_mode === 'both')
      ) {
        let isSnoozed = false
        try {
          const snoozeExpiry = localStorage.getItem(
            `anahix_notice_snooze_${product.id}`,
          )
          if (snoozeExpiry && Number(snoozeExpiry) > Date.now()) {
            isSnoozed = true
          } else if (
            sessionStorage.getItem(`anahix_notice_snooze_${product.id}`)
          ) {
            isSnoozed = true
          }
        } catch {}

        if (!isSnoozed) {
          setIsNoticeOpen(true)
          return
        }
      }

      executeAddToCart()
    }

    const executeAddToCart = () => {
      if (unavailable(product)) return
      cartStore.addItem(
        {
          ...product,
          price_toman: offer(product, selectedPlan).effectivePrice,
        },
        1,
        selectedPlan || undefined,
      )
      cartAdded(
        selectedPlan
          ? `${product.title_fa} (${selectedPlan.title})`
          : product.title_fa,
        `سرویس به ارزش ${toPersianDigits(effectivePrice.toLocaleString())} تومان به سبد خرید اضافه شد.`,
        product.image_url,
      )
      setIsNoticeOpen(false)
      onSelect(product)
    }

    const handleQuantityChange = (newQty: number) => {
      if (newQty <= 0) {
        cartStore.removeItem(product.id, selectedPlan?.id)
      } else {
        cartStore.updateQuantity(product.id, newQty, selectedPlan?.id)
      }
    }

    return (
      <div
        dir="rtl"
        className="group relative min-w-0 h-full flex flex-col justify-between overflow-hidden rounded-surface border border-border/80 bg-card text-card-foreground shadow-surface duration-motion ease-motion transition-all hover:border-foreground/30 focus-within:border-foreground/50 [overflow-wrap:anywhere]"
      >
        <div>
          {/* Product Cover Artwork Header */}
          <div className="relative">
            <Link
              to={`/products/${product.slug || product.id}`}
              aria-label={product.title_fa}
              className="block"
            >
              <ProductArt product={product} />
            </Link>
            {/* Floating Top Badges (Never wrap or collide) */}
            <div className="absolute top-3 inset-x-3 flex flex-wrap gap-1 items-center justify-between pointer-events-none">
              {/* Delivery Mode Badge */}
              <div className="flex items-center gap-1.5">
                <DeliveryBadge product={product} />
              </div>
              {/* Two Distinct Badge Types */}
              <div className="flex items-center gap-1.5">
                {hasTimedDiscount && discountPercent > 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-control bg-rose-600 text-white text-[10px] sm:text-[11px] font-black px-2.5 py-1 shadow-control border border-rose-400/40">
                    <Flame className="h-3.5 w-3.5" />
                    <span>
                      {toPersianDigits(discountPercent)}٪ تخفیف زمان‌دار
                    </span>
                  </span>
                ) : discountPercent > 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-control bg-emerald-800 text-white text-[10px] sm:text-[11px] font-black px-2.5 py-1 shadow-control border border-emerald-400/30">
                    <Tag className="h-3 w-3" />
                    <span>{toPersianDigits(discountPercent)}٪ تخفیف</span>
                  </span>
                ) : null}
              </div>
            </div>

            {/* Timed Countdown Bar at Bottom of Artwork (100% Responsive, Sleek Vibe Farsi Style, No Wrap) */}
            {hasTimedDiscount && discountPercent > 0 && (
              <div className="absolute bottom-2.5 inset-x-2.5 flex items-center justify-between p-1.5 px-2.5 rounded-control bg-slate-950/85 backdrop-blur-md border border-white/15 text-white shadow-xs">
                <div className="flex items-center gap-1 text-[11px] font-bold text-amber-300">
                  <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>مهلت تخفیف:</span>
                </div>
                <span
                  className="font-mono font-latin text-xs font-black text-rose-300 tracking-wider"
                  dir="ltr"
                >
                  {toPersianDigits(liveCountdown) || '۰۰:۰۰:۰۰'}
                </span>
              </div>
            )}
          </div>

          {/* Content Section (Clean, without internal border-t dividing lines) */}
          <div className="p-4 sm:p-5 pt-3 space-y-3">
            {/* Title & Ratings */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <Link
                  to={`/products/${product.slug || product.id}`}
                  className="min-w-0 hover:underline underline-offset-4 transition-colors"
                >
                  <h3 className="text-base font-black tracking-tight text-foreground leading-6 min-h-12 line-clamp-2">
                    {product.title_fa}
                  </h3>
                </Link>

                {/* Star Rating Badge (Controlled from Admin, hides when <= 0 - Screenshot Request) */}
                {product.rating_average !== undefined &&
                Number(product.rating_average) > 0 ? (
                  <div className="flex items-center gap-1 text-[11px] font-bold text-amber-500 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-control shrink-0">
                    <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                    <span className="font-latin">
                      {(() => {
                        const r = Number(product.rating_average)
                        return r % 1 === 0
                          ? r.toLocaleString('fa-IR')
                          : r.toLocaleString('fa-IR', {
                              minimumFractionDigits: 1,
                              maximumFractionDigits: 2,
                            })
                      })()}
                    </span>
                  </div>
                ) : null}
              </div>

              {product.title_en &&
                product.title_en.trim() !== product.title_fa.trim() && (
                  <p
                    className="text-xs text-muted-foreground font-latin text-left line-clamp-1"
                    dir="ltr"
                  >
                    {product.title_en}
                  </p>
                )}
            </div>

            {product.description_fa && (
              <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                {product.description_fa}
              </p>
            )}

            {/* Delivery SLA line if explicitly defined by admin */}
            {
              <div className="text-[11px] text-muted-foreground font-medium flex items-center gap-1 pt-0.5 font-sans">
                <span>زمان تحویل — {timing(product, selectedPlan)}</span>
              </div>
            }

            {/* Custom Badges entered by Admin (in each line) */}
            {(() => {
              if (!product.badges_json) return null
              try {
                const badges = JSON.parse(product.badges_json)
                if (Array.isArray(badges) && badges.length > 0) {
                  return (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {badges.map((b: string) => (
                        <span
                          key={b}
                          className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-control bg-secondary/80 text-foreground border border-border/60"
                        >
                          <Sparkles className="h-2.5 w-2.5 text-brand" />
                          <span>{b}</span>
                        </span>
                      ))}
                    </div>
                  )
                }
              } catch {}
              return null
            })()}

            {(product.warranty_text || product.delivery_method_text) && (
              <dl className="grid gap-1 text-xs leading-5">
                {[
                  [
                    'تحویل',
                    product.stock_display_mode === 'custom_text'
                      ? undefined
                      : product.delivery_method_text,
                  ],
                  ['ضمانت', product.warranty_text],
                ].map(
                  ([name, value]) =>
                    value && (
                      <div key={name} className="flex gap-3 justify-between">
                        <dt className="text-muted-foreground">{name}</dt>
                        <dd className="truncate" title={value}>
                          {value}
                        </dd>
                      </div>
                    ),
                )}
              </dl>
            )}
            <div className="flex items-center empty:hidden">
              {!isOutOfStock &&
              product.stock_display_mode !== 'hide' &&
              isFlashSaleActive &&
              product.flash_sale_stock ? (
                <div className="w-full space-y-1">
                  <div className="flex justify-between text-[10px] font-bold text-muted-foreground">
                    <span className="text-brand flex items-center gap-1">
                      <Boxes className="h-3 w-3" />
                      <span>موجودی جشنواره:</span>
                    </span>
                    <span className="font-latin">
                      {Number(product.flash_sale_sold || 0).toLocaleString(
                        'fa-IR',
                      )}{' '}
                      از{' '}
                      {Number(product.flash_sale_stock).toLocaleString('fa-IR')}{' '}
                      فروخته شده
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden border border-border/40">
                    <div
                      className="h-full bg-brand rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.round(
                            ((product.flash_sale_sold || 0) /
                              Math.max(product.flash_sale_stock || 1, 1)) *
                              100,
                          ),
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              ) : stock ? (
                <span className="inline-flex items-center gap-1.5 rounded-control bg-secondary px-2 py-1 text-xs font-semibold text-foreground">
                  <Boxes className="size-3.5" />
                  {stock}
                </span>
              ) : null}
            </div>
          </div>
        </div>

        {/* Card Footer: Pricing and Actions (Unified Graphite Standard) */}
        <div className="p-4 sm:p-5 pt-0 space-y-3">
          {/* Plans & Durations Fast Selector */}
          {plans.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {plans.map((pl) => {
                const isSelected = selectedPlan?.id === pl.id
                return (
                  <button
                    key={pl.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      setPlanId(pl.id)
                    }}
                    className={`min-h-10 max-w-full px-3 py-1 rounded-control text-xs font-bold transition-colors cursor-pointer duration-motion active:scale-[0.98] ${
                      isSelected
                        ? 'bg-primary text-primary-foreground font-black shadow-control'
                        : 'bg-muted/30 hover:bg-muted text-muted-foreground hover:text-foreground border border-border/60'
                    }`}
                  >
                    {pl.title}
                  </button>
                )
              })}
            </div>
          )}

          {/* Pricing Row (Unified Graphite Typography & Contrast - Image 2 Fix) */}
          <div className="flex flex-wrap gap-1 items-baseline justify-between pt-2.5 border-t border-border/60">
            <span className="text-xs text-muted-foreground font-bold">
              {selectedPlan ? 'قیمت پلن' : 'قیمت'}
            </span>
            <div className="flex items-baseline gap-2">
              {discountPercent > 0 && originalPrice && (
                <span className="text-xs text-muted-foreground line-through font-sans font-medium">
                  {formatToman(originalPrice)}
                </span>
              )}
              <div className="flex items-baseline gap-1">
                <span className="text-lg sm:text-xl font-black font-sans text-foreground tracking-tight">
                  {formatToman(effectivePrice)}
                </span>
                <span className="text-xs text-muted-foreground font-sans">
                  تومان
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons Stacked Vertically */}
          <div className="space-y-2">
            {/* Primary Action Button: Add to Cart or Quantity Selector */}
            {isOutOfStock ? (
              <div className="space-y-1.5">
                <div className="w-full py-1.5 px-3 rounded-control bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/30 text-[11px] font-black text-center flex items-center justify-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{product.out_of_stock_text?.trim() || 'ناموجود'}</span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    setIsStockAlertOpen(true)
                  }}
                  className="w-full h-9 rounded-control border border-brand/40 bg-brand/10 hover:bg-brand/20 text-brand text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer duration-motion active:scale-[0.98]"
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span>موجود شد به من اطلاع بده</span>
                </button>
              </div>
            ) : currentQuantity > 0 ? (
              <QuantitySelector
                value={currentQuantity}
                onChange={handleQuantityChange}
                size="md"
                className="w-full justify-between"
              />
            ) : (
              <button
                type="button"
                onClick={handleAddToCart}
                className="w-full h-10 rounded-control bg-primary hover:bg-primary-hover text-primary-foreground font-black text-xs duration-motion ease-motion active:scale-[0.98] shadow-control flex items-center justify-center gap-2 cursor-pointer"
                title="افزودن به سبد خرید"
              >
                <ShoppingCart className="h-4 w-4" />
                <span>افزودن به سبد خرید</span>
              </button>
            )}

            {/* Secondary Action: Plans & Details Button */}
            <Link
              to={`/products/${product.slug || product.id}`}
              className="w-full h-9 rounded-control border border-border/60 bg-card hover:bg-muted text-xs font-bold text-foreground duration-motion ease-motion active:scale-[0.98] flex items-center justify-center gap-1.5 transition-colors"
              title="مشاهده پلن‌ها و جزئیات"
            >
              <span>مشاهده پلن‌ها و جزئیات</span>
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Pre-Purchase Notice Modal */}
        {isNoticeOpen && (
          <PrePurchaseNoticeModal
            isOpen={isNoticeOpen}
            product={product}
            plan={selectedPlan}
            onConfirm={executeAddToCart}
            onClose={() => setIsNoticeOpen(false)}
          />
        )}

        {/* Stock Alert Modal */}
        <StockAlertModal
          isOpen={isStockAlertOpen}
          onClose={() => setIsStockAlertOpen(false)}
          product={product}
          planTitle={selectedPlan?.title}
        />
      </div>
    )
  },
)

ProductCard.displayName = 'ProductCard'
