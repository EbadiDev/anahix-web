import { Clock, Key, Package, Sparkles, X } from 'lucide-react'
import type React from 'react'
import { useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { useDialogFocus } from '../../lib/useDialogFocus'
import type { Order } from '../../types'
import { formatToman, toPersianDigits } from '../../utils/formatters'
import { useNotification } from '../vibefarsi/NotificationContext'
import { SearchInput } from '../vibefarsi/SearchInput'
import { ExpiryField, useExpiry } from './Expiry'
import { DeliveryHelp, Secret } from './OrderTools'

interface ProfileProductsTabProps {
  userId: string
  orders: Order[]
}

export const ProfileProductsTab: React.FC<ProfileProductsTabProps> = ({
  orders,
  userId,
}) => {
  const expiry = useExpiry(userId)
  const { error } = useNotification()
  const [selectedProduct, setSelectedProduct] = useState<Order | null>(null)
  const detailRef = useDialogFocus(!!selectedProduct)
  const [copiedKey, setCopiedKey] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [visibleCount, setVisibleCount] = useState<number>(6)

  // Filter completed and digital product orders
  const digitalProducts = useMemo(() => {
    return orders.filter((o) => o.status === 'COMPLETED' && o.product_title)
  }, [orders])

  const filteredProducts = useMemo(() => {
    if (!searchQuery.trim()) return digitalProducts
    const q = searchQuery.toLowerCase().trim()
    return digitalProducts.filter(
      (o) =>
        o.product_title.toLowerCase().includes(q) ||
        o.order_no.toLowerCase().includes(q),
    )
  }, [digitalProducts, searchQuery])

  const copyToClipboard = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      error('کپی انجام نشد', 'متن را انتخاب و دستی کپی کنید.')
      return
    }
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(''), 2000)
  }

  return (
    <div className="space-y-4">
      {/* 1. Header Banner - Graphite Technical Minimal */}
      <div className="rounded-surface border border-border/80 bg-card p-4 sm:p-5 shadow-surface flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-control bg-secondary text-secondary-foreground border border-border/60 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-brand" />
            </div>
            <h3 className="text-base font-bold text-foreground">
              محصولات تحویل‌شده
            </h3>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            برای بررسی خریدهای در حال پردازش به سفارش‌ها بروید.
          </p>
        </div>

        {/* Search & Action Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-56">
            <SearchInput
              value={searchQuery}
              placeholder="جستجو در اشتراک‌ها..."
              ariaLabel="جستجو در اشتراک‌ها..."
              onChange={(q) => {
                setSearchQuery(q)
                setVisibleCount(6)
              }}
            />
          </div>

          <Link to="/">
            <button
              type="button"
              className="h-9 px-4 rounded-control bg-primary hover:bg-primary-hover text-primary-foreground font-black text-xs flex items-center gap-1.5 duration-motion ease-motion active:scale-[0.98] shadow-control cursor-pointer shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>خرید اشتراک جدید</span>
            </button>
          </Link>
        </div>
      </div>

      {/* 2. Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="p-12 rounded-surface border border-dashed border-border/60 bg-card/40 text-center">
          <Package className="w-10 h-10 text-muted-foreground/60 mx-auto mb-3" />
          <h4 className="text-sm font-bold text-foreground">
            {searchQuery
              ? 'اشتراکی با این عبارت یافت نشد'
              : 'هنوز اشتراک یا محصول دیجیتالی ثبت نکرده‌اید'}
          </h4>
          <p className="text-xs text-muted-foreground mt-1">
            پس از تحویل، اطلاعات خرید شما اینجا نمایش داده می‌شود.
          </p>
          <Link to="/" className="inline-block mt-4">
            <button
              type="button"
              className="h-9 px-4 rounded-control bg-primary hover:bg-primary-hover text-primary-foreground font-black text-xs duration-motion ease-motion active:scale-[0.98] shadow-control cursor-pointer"
            >
              مشاهده کاتالوگ محصولات
            </button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredProducts.slice(0, visibleCount).map((order) => {
              const slug =
                order.product_slug || order.delivered_items?.[0]?.product_slug

              return (
                <div
                  key={order.order_no}
                  className="p-5 rounded-surface border border-border/80 bg-card shadow-surface duration-motion ease-motion hover:border-foreground/40 transition-all flex flex-col justify-between space-y-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-control bg-secondary text-secondary-foreground border border-border/60 flex items-center justify-center font-bold text-base shadow-control shrink-0">
                          <Sparkles className="w-4 h-4 text-brand" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-foreground">
                            {order.product_title}
                          </h4>
                          <span className="text-[11px] font-mono text-muted-foreground">
                            سفارش #{order.order_no}
                          </span>
                        </div>
                      </div>

                      <span className="text-xs text-emerald-700 dark:text-emerald-400">
                        تحویل‌شده
                      </span>
                    </div>

                    <div className="mt-4 p-3 rounded-control bg-muted/30 border border-border/30 space-y-2 text-xs">
                      <div className="flex items-center justify-between text-muted-foreground">
                        <span>روش تحویل:</span>
                        <span className="font-semibold text-foreground">
                          {order.delivered_link
                            ? 'لینک فعال‌سازی'
                            : order.delivered_credentials
                              ? 'اطلاعات ورود'
                              : 'طبق سفارش'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-muted-foreground">
                        <span>تاریخ خرید:</span>
                        <span className="font-mono text-foreground font-latin">
                          {new Date(order.created_at).toLocaleDateString(
                            'fa-IR',
                          )}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-muted-foreground">
                        <span>مبلغ سفارش:</span>
                        <span className="font-bold text-foreground font-sans">
                          {formatToman(order.amount_toman)} تومان
                        </span>
                      </div>
                    </div>
                  </div>

                  <ExpiryField order={order} expiry={expiry} />
                  <div className="flex flex-wrap items-center justify-between pt-3 border-t border-border/60 gap-2">
                    {slug && (
                      <Link
                        className="text-xs underline"
                        to={`/products/${encodeURIComponent(slug)}`}
                      >
                        خرید دوباره
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={() => setSelectedProduct(order)}
                      className="h-8 px-3 rounded-control border border-border/80 bg-card hover:bg-muted text-xs font-bold text-foreground duration-motion ease-motion active:scale-[0.98] flex items-center gap-1.5 cursor-pointer"
                    >
                      <Key className="w-3.5 h-3.5 text-brand" />
                      <span>جزئیات تحویل</span>
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Load More Products Button */}
          {visibleCount < filteredProducts.length && (
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 6)}
                className="h-10 px-5 rounded-control border border-border/60 bg-card hover:bg-muted text-foreground font-black text-xs duration-motion ease-motion active:scale-[0.98] shadow-control cursor-pointer inline-flex items-center gap-2"
              >
                <span>بارگذاری اشتراک‌های بیشتر</span>
                <span className="text-[11px] text-muted-foreground font-latin">
                  (نمایش{' '}
                  {toPersianDigits(
                    Math.min(visibleCount, filteredProducts.length),
                  )}{' '}
                  از {toPersianDigits(filteredProducts.length)})
                </span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Product Detail / License Modal - Graphite Overlay */}
      {selectedProduct &&
        createPortal(
          <div
            ref={detailRef}
            role="dialog"
            aria-modal="true"
            aria-label="جزئیات تحویل"
            tabIndex={-1}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setSelectedProduct(null)
            }}
            className="fixed inset-0 z-[99999] overflow-y-auto bg-black/75 backdrop-blur-md p-3 sm:p-6 animate-in fade-in"
            style={{ top: 0, left: 0, right: 0, bottom: 0 }}
            dir="rtl"
          >
            <div className="min-h-full w-full flex items-start sm:items-center justify-center">
              <div className="w-full max-w-md my-auto bg-card text-card-foreground rounded-surface border border-border/80 shadow-overlay p-6 space-y-4 animate-in zoom-in-95">
                <div className="flex items-center justify-between pb-3 border-b border-border/60">
                  <div>
                    <h3 className="text-sm font-black text-foreground">
                      {selectedProduct.product_title}
                    </h3>
                    <p className="text-xs text-muted-foreground font-mono mt-0.5 font-latin">
                      #{selectedProduct.order_no}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="بستن جزئیات تحویل"
                    onClick={() => setSelectedProduct(null)}
                    className="p-1 rounded-control text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <DeliveryHelp order={selectedProduct} />
                {selectedProduct.delivered_link ? (
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-foreground">
                      لینک تحویل:
                    </span>
                    <div className="p-2.5 rounded-control bg-muted/30 border border-border/60 flex items-center justify-between gap-2">
                      <span className="text-xs font-mono truncate text-brand font-latin">
                        <Secret value={selectedProduct.delivered_link} />
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          copyToClipboard(
                            selectedProduct.delivered_link || '',
                            'modal_link',
                          )
                        }
                        className="h-7 px-3 rounded-control bg-primary text-primary-foreground font-black text-xs duration-motion ease-motion active:scale-[0.98] shadow-control cursor-pointer shrink-0"
                      >
                        {copiedKey === 'modal_link' ? 'کپی شد' : 'کپی'}
                      </button>
                    </div>
                  </div>
                ) : selectedProduct.delivered_credentials ? (
                  <div className="p-3.5 rounded-control bg-muted/30 border border-border/60 space-y-2.5 text-xs font-mono font-latin">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">
                        نام کاربری / ایمیل:
                      </span>
                      <span className="text-foreground font-bold">
                        <Secret
                          value={selectedProduct.delivered_credentials.email}
                        />
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">رمز عبور:</span>
                      <span className="text-foreground font-bold">
                        <Secret
                          value={selectedProduct.delivered_credentials.password}
                        />
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-control bg-amber-500/10 border border-amber-500/20 text-xs text-amber-500 flex items-center gap-2">
                    <Clock className="w-4 h-4 shrink-0" />
                    <span>
                      <Link
                        className="underline"
                        to={`/track?order_no=${encodeURIComponent(selectedProduct.order_no)}`}
                      >
                        مشاهده همه اقلام و جزئیات تحویل
                      </Link>
                    </span>
                  </div>
                )}

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(null)}
                    className="h-8 px-4 rounded-control border border-border/60 bg-card hover:bg-muted text-xs font-bold text-foreground duration-motion ease-motion active:scale-[0.98] cursor-pointer"
                  >
                    بستن
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
