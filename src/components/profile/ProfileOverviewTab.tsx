import { ArrowLeft, Package, Radio, ShoppingCart, Wallet } from 'lucide-react'
import type React from 'react'
import { Link } from 'react-router-dom'
import { isActiveOrder, orderLabels } from '../../lib/orderState'
import type { CustomerProfile, Order, VirtualNumberOrder } from '../../types'
import { usePayments } from '../../usePayments'
import { formatToman, toPersianDigits } from '../../utils/formatters'
import { Balance } from './AccountTools'
import { Upcoming } from './Expiry'

interface ProfileOverviewTabProps {
  customer: CustomerProfile
  orders: Order[]
  virtualOrders: VirtualNumberOrder[]
  onSelectTab: (tabId: string) => void
  onOpenWalletModal: () => void
}

export const ProfileOverviewTab: React.FC<ProfileOverviewTabProps> = ({
  customer,
  orders,
  virtualOrders,
  onSelectTab,
  onOpenWalletModal,
}) => {
  const { walletEnabled } = usePayments()
  const activeNumbers = virtualOrders.filter(
    (v) => v.status === 'PENDING' || v.status === 'RECEIVED',
  )
  const completedOrders = orders.filter((o) => o.status === 'COMPLETED')
  const pendingOrders = orders.filter(isActiveOrder)

  const action = orders.find((o) => o.status === 'WAITING_CUSTOMER_2FA')
  return (
    <div className="space-y-5">
      {action && (
        <Link
          to={`/track?order_no=${encodeURIComponent(action.order_no)}`}
          className="block w-full text-start p-4 rounded-surface border border-brand/40 bg-brand/10 text-sm"
        >
          برای تکمیل سفارش {action.product_title} کد تأیید را وارد کنید ←
        </Link>
      )}
      <section className="rounded-surface border border-border bg-card shadow-surface overflow-hidden">
        {walletEnabled && (
          <div className="flex flex-wrap gap-4 items-center justify-between p-5 sm:p-7">
            <div>
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Wallet className="size-4" />
                موجودی کیف پول
              </p>
              <p className="mt-2 text-2xl sm:text-3xl font-black">
                <Balance control amount={customer.balance_toman || 0} />{' '}
                <span className="text-sm text-muted-foreground font-normal">
                  تومان
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenWalletModal}
              className="rounded-control bg-primary text-primary-foreground h-11 px-4 text-xs font-bold hover:bg-primary-hover"
            >
              افزایش موجودی
            </button>
          </div>
        )}
        <div className="grid grid-cols-3 border-t border-border bg-muted/30">
          {[
            {
              id: 'orders',
              label: 'در جریان',
              count: pendingOrders.length,
              icon: ShoppingCart,
            },
            {
              id: 'products',
              label: 'تحویل‌شده',
              count: completedOrders.length,
              icon: Package,
            },
            {
              id: 'numbers',
              label: 'شماره فعال',
              count: activeNumbers.length,
              icon: Radio,
            },
          ].map(({ id, label, count, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className="text-start p-3 sm:p-5 border-e last:border-e-0 border-border hover:bg-muted"
            >
              <div className="flex items-center gap-2 mb-1">
                <Icon className="size-4 text-muted-foreground" />
                <strong className="text-lg">{toPersianDigits(count)}</strong>
              </div>
              <span className="text-xs text-muted-foreground">{label}</span>
            </button>
          ))}
        </div>
      </section>
      <div
        className={
          walletEnabled
            ? 'grid grid-cols-2 sm:grid-cols-4 gap-2'
            : 'grid grid-cols-3 gap-2'
        }
      >
        {[
          { id: 'orders', label: 'سفارش‌ها', icon: ShoppingCart },
          { id: 'products', label: 'اشتراک‌ها', icon: Package },
          { id: 'numbers', label: 'شماره مجازی', icon: Radio },
          ...(walletEnabled
            ? [{ id: 'wallet', label: 'تراکنش‌ها', icon: Wallet }]
            : []),
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => onSelectTab(id)}
            className="text-xs font-semibold rounded-control border border-border bg-card hover:bg-muted flex gap-2 items-center justify-center min-h-12"
          >
            <Icon className="size-4" />
            {label}
          </button>
        ))}
      </div>
      <Upcoming
        userId={customer.id}
        orders={completedOrders}
        open={() => onSelectTab('products')}
      />
      <section className="p-5 rounded-surface border border-border bg-card">
        <div className="flex justify-between items-center">
          <h2 className="text-sm font-bold">آخرین سفارش‌ها</h2>
          <button
            type="button"
            onClick={() => onSelectTab('orders')}
            className="text-xs inline-flex gap-1 items-center h-9"
          >
            همه سفارش‌ها
            <ArrowLeft className="size-4" />
          </button>
        </div>
        {!orders.length && (
          <div className="py-8 text-center">
            <Package className="mx-auto mb-3 size-8 text-muted-foreground" />
            <p className="text-sm font-bold">هنوز سفارشی ندارید</p>
            <a
              href="/category/all"
              className="mt-3 inline-flex items-center h-10 px-4 text-xs border border-border rounded-control hover:bg-muted"
            >
              مشاهده محصولات
            </a>
          </div>
        )}
        {[...orders]
          .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
          .slice(0, 5)
          .map((o) => (
            <Link
              key={o.order_no}
              to={`/track?order_no=${encodeURIComponent(o.order_no)}`}
              className="w-full text-start py-4 border-t border-border grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] items-center gap-3 text-xs hover:bg-muted/40 transition-colors"
            >
              <div className="min-w-0">
                <strong className="truncate block">{o.product_title}</strong>
                <span className="block mt-2 text-muted-foreground">
                  {new Date(o.created_at).toLocaleDateString('fa-IR')} ·{' '}
                  {toPersianDigits(o.order_no)}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-4">
                <span
                  className={
                    o.status === 'WAITING_CUSTOMER_2FA'
                      ? 'rounded-control px-2 py-1.5 bg-brand/10 text-brand font-bold'
                      : 'rounded-control px-2 py-1.5 bg-secondary text-secondary-foreground'
                  }
                >
                  {orderLabels[o.status] ?? 'در حال پردازش'}
                </span>
                <strong>{formatToman(o.amount_toman)} تومان</strong>
                <ArrowLeft
                  aria-hidden="true"
                  className="size-4 text-muted-foreground"
                />
              </div>
            </Link>
          ))}
      </section>
    </div>
  )
}
