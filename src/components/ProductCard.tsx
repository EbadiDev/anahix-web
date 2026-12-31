import {
  AlertCircle,
  ArrowLeft,
  Bell,
  Boxes,
  Clock,
  ShoppingCart,
  Star,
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
import { ProductBadges } from './ProductBadges'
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
    const rating = Number(product.rating_average)
    const detailsLabel =
      plans.length > 1 ? 'مشاهده پلن‌ها و جزئیات' : 'مشاهده جزئیات'
    const title =
      product.title_fa?.trim() || product.title_en?.trim() || product.slug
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

    const deliveryTime = timing(product, selectedPlan)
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
        data-glass="interactive"
        className="shop-product group relative min-w-0 h-full flex flex-col overflow-hidden rounded-surface border bg-card text-card-foreground shadow-surface [overflow-wrap:anywhere]"
      >
        <div className="product-body grow">
          {/* Product Cover Artwork Header */}
          <div className="product-cover relative">
            <Link
              to={`/products/${product.slug || product.id}`}
              state={{ planId: selectedPlan?.id }}
              aria-label={title}
              className="block"
            >
              <ProductArt product={product} />
            </Link>

            {/* Timed Countdown Bar at Bottom of Artwork (100% Responsive, Sleek Vibe Farsi Style, No Wrap) */}
            {hasTimedDiscount && discountPercent > 0 && (
              <div className="product-countdown absolute bottom-2.5 inset-x-2.5 flex items-center justify-between p-1.5 px-2.5 rounded-control media-ink border border-white/15 text-white shadow-xs">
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
          <div className="product-info min-w-0">
            <div className="min-w-0 space-y-1">
              <div className="flex items-start justify-between gap-2">
                <Link
                  to={`/products/${product.slug || product.id}`}
                  state={{ planId: selectedPlan?.id }}
                  className="min-w-0 hover:underline underline-offset-4"
                >
                  <h3
                    className="font-black text-foreground line-clamp-2"
                    title={title}
                  >
                    <bdi>{title}</bdi>
                  </h3>
                </Link>
                {rating > 0 && rating <= 5 && (
                  <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 text-xs font-bold">
                    <span className="sr-only">امتیاز</span>
                    <Star
                      aria-hidden="true"
                      className="size-3.5 fill-amber-500 text-amber-500"
                    />
                    {rating.toLocaleString('fa-IR', {
                      maximumFractionDigits: 2,
                    })}
                  </span>
                )}
              </div>
              {product.title_en?.trim() &&
                product.title_en.trim() !== title && (
                  <p
                    className="text-xs text-muted-foreground font-latin text-right line-clamp-1"
                    dir="ltr"
                  >
                    {product.title_en}
                  </p>
                )}
            </div>
            <div className="product-facts">
              <DeliveryBadge product={product} />
              {deliveryTime !== 'اعلام نشده' && (
                <span className="product-time">
                  <Clock className="size-3.5 shrink-0" />
                  <bdi>{deliveryTime}</bdi>
                </span>
              )}
            </div>
            {/* Custom Badges entered by Admin (in each line) */}
            <ProductBadges raw={product.badges_json} compact />
            {product.show_sales_count && (product.sales_count ?? 0) > 0 && (
              <span className="text-xs text-muted-foreground">
                {product.sales_count?.toLocaleString('fa-IR')} فروش
              </span>
            )}

            {product.warranty_text?.trim() && (
              <p className="text-xs text-muted-foreground leading-5">
                ضمانت · <bdi>{product.warranty_text}</bdi>
              </p>
            )}
            <div className="flex items-center empty:hidden">
              {!isOutOfStock &&
              product.stock_display_mode === 'show_exact' &&
              product.show_progress !== false &&
              isFlashSaleActive &&
              product.flash_sale_stock ? (
                <div className="w-full space-y-1">
                  <div className="flex justify-between text-[10px] font-bold text-muted-foreground">
                    <span className="text-brand flex items-center gap-1">
                      <Boxes className="h-3 w-3" />
                      <span>موجودی جشنواره:</span>
                    </span>
                    {product.show_sales_count && (
                      <span className="font-latin">
                        {Number(product.flash_sale_sold || 0).toLocaleString(
                          'fa-IR',
                        )}{' '}
                        از{' '}
                        {Number(product.flash_sale_stock).toLocaleString(
                          'fa-IR',
                        )}{' '}
                        فروخته شده
                      </span>
                    )}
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
              ) : null}
            </div>
          </div>
        </div>

        {/* Card Footer: Pricing and Actions (Unified Graphite Standard) */}
        <div className="px-4 pb-4 space-y-3">
          {plans.length > 1 && (
            <label className="block space-y-1 text-xs font-bold">
              <span>انتخاب پلن ({toPersianDigits(plans.length)})</span>
              <select
                className="w-full min-w-0 rounded-control border border-border bg-card text-foreground px-2 min-h-11 text-sm"
                value={selectedPlan?.id}
                onChange={(e) =>
                  setPlanId(
                    plans.find((plan) => String(plan.id) === e.target.value)
                      ?.id,
                  )
                }
              >
                {plans.map((pl) => (
                  <option key={pl.id} value={pl.id}>
                    {[
                      pl.title,
                      pl.duration_text && !pl.title.includes(pl.duration_text)
                        ? pl.duration_text
                        : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </option>
                ))}
              </select>
            </label>
          )}
          {plans.length === 1 && selectedPlan && (
            <p className="text-xs font-bold">
              <bdi>
                {[selectedPlan.title, selectedPlan.duration_text]
                  .filter(
                    (x, i, arr) => x && arr.indexOf(x) === i && x !== title,
                  )
                  .join(' · ')}
              </bdi>
            </p>
          )}
          <div className="flex flex-wrap gap-x-2 gap-y-1 items-center justify-between pt-3 border-t border-border">
            {isOutOfStock ? (
              <span className="inline-flex gap-1 items-center font-bold text-xs text-destructive">
                <AlertCircle className="size-3.5 shrink-0" />
                <bdi>{product.out_of_stock_text?.trim() || 'ناموجود'}</bdi>
              </span>
            ) : stock ? (
              <span className="inline-flex min-w-0 items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                <span
                  aria-hidden="true"
                  className="size-1.5 shrink-0 rounded-full bg-emerald-600 dark:bg-emerald-400"
                />
                <bdi>{stock}</bdi>
              </span>
            ) : (
              <span className="text-xs text-muted-foreground">
                {selectedPlan ? 'قیمت پلن' : 'قیمت'}
              </span>
            )}
            <div className="ms-auto min-w-0 text-end">
              {discountPercent > 0 && originalPrice ? (
                <div className="flex flex-wrap gap-2 items-center justify-end text-xs">
                  <span className="text-rose-700 dark:text-rose-300 font-bold">
                    {toPersianDigits(discountPercent)}٪ تخفیف
                  </span>
                  <del className="text-muted-foreground">
                    {formatToman(originalPrice)}
                  </del>
                </div>
              ) : null}
              <span className="text-lg font-black tabular-nums text-foreground">
                {formatToman(effectivePrice)}
              </span>{' '}
              <span className="text-xs text-muted-foreground">تومان</span>
            </div>
          </div>
          {/* Action Buttons Stacked Vertically */}
          <div className="space-y-2">
            {/* Primary Action Button: Add to Cart or Quantity Selector */}
            {isOutOfStock ? (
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
                className="w-full h-10 rounded-control bg-primary hover:bg-primary-hover text-primary-foreground font-black text-sm duration-motion ease-motion active:scale-[0.98] shadow-control flex items-center justify-center gap-2 cursor-pointer"
                title="افزودن به سبد خرید"
              >
                <ShoppingCart className="h-4 w-4" />
                <span>افزودن به سبد خرید</span>
              </button>
            )}

            {/* Secondary Action: Plans & Details Button */}
            <Link
              to={`/products/${product.slug || product.id}`}
              state={{ planId: selectedPlan?.id }}
              className="w-full min-h-10 text-sm font-bold text-primary hover:underline flex items-center justify-center gap-1.5"
              title={detailsLabel}
            >
              <span>{detailsLabel}</span>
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
