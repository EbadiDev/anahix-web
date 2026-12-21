import {
  Bell,
  ChevronLeft,
  Crown,
  Gift,
  Heart,
  LayoutDashboard,
  LogIn,
  MessageSquare,
  Package,
  Radio,
  Settings,
  Shield,
  Sparkles,
  Star,
  User,
  UserCheck,
  Wallet,
  X,
} from 'lucide-react'
import type React from 'react'
import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AuthModal } from '../components/AuthModal'
import { CartDrawer } from '../components/CartDrawer'
import { Header } from '../components/Header'
import { ProfileOverviewTab } from '../components/profile/ProfileOverviewTab'
import { WalletTopupModal } from '../components/profile/WalletTopupModal'
import { Button } from '../components/ui/button'
import { LoadingState } from '../components/vibefarsi/LoadingState'
import {
  ProfileNavigation,
  type ProfileTabId,
  type TabDefinition,
} from '../features/profile/ProfileNavigation'
import { apiService } from '../services/api'
import type { CustomerProfile, Order, VirtualNumberOrder } from '../types'
import { getSiteBrandName } from '../utils/brand'
import { toPersianDigits } from '../utils/formatters'

const ProfileFavoritesTab = lazy(() =>
  import('../components/profile/ProfileFavoritesTab').then((m) => ({
    default: m.ProfileFavoritesTab,
  })),
)
const ProfileLoyaltyTab = lazy(() =>
  import('../components/profile/ProfileLoyaltyTab').then((m) => ({
    default: m.ProfileLoyaltyTab,
  })),
)
const ProfileNotificationsTab = lazy(() =>
  import('../components/profile/ProfileNotificationsTab').then((m) => ({
    default: m.ProfileNotificationsTab,
  })),
)
const ProfileNumberSessionsTab = lazy(() =>
  import('../components/profile/ProfileNumberSessionsTab').then((m) => ({
    default: m.ProfileNumberSessionsTab,
  })),
)
const ProfileOrdersTab = lazy(() =>
  import('../components/profile/ProfileOrdersTab').then((m) => ({
    default: m.ProfileOrdersTab,
  })),
)
const ProfilePersonalTab = lazy(() =>
  import('../components/profile/ProfilePersonalTab').then((m) => ({
    default: m.ProfilePersonalTab,
  })),
)
const ProfileProductsTab = lazy(() =>
  import('../components/profile/ProfileProductsTab').then((m) => ({
    default: m.ProfileProductsTab,
  })),
)
const ProfileReferralTab = lazy(() =>
  import('../components/profile/ProfileReferralTab').then((m) => ({
    default: m.ProfileReferralTab,
  })),
)
const ProfileReviewsTab = lazy(() =>
  import('../components/profile/ProfileReviewsTab').then((m) => ({
    default: m.ProfileReviewsTab,
  })),
)
const ProfileSecurityTab = lazy(() =>
  import('../components/profile/ProfileSecurityTab').then((m) => ({
    default: m.ProfileSecurityTab,
  })),
)
const ProfileSettingsTab = lazy(() =>
  import('../components/profile/ProfileSettingsTab').then((m) => ({
    default: m.ProfileSettingsTab,
  })),
)
const ProfileSupportTab = lazy(() =>
  import('../components/profile/ProfileSupportTab').then((m) => ({
    default: m.ProfileSupportTab,
  })),
)
const ProfileWalletTab = lazy(() =>
  import('../components/profile/ProfileWalletTab').then((m) => ({
    default: m.ProfileWalletTab,
  })),
)
export const UserProfilePage: React.FC = () => {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const [customer, setCustomer] = useState<CustomerProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false)
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false)
  const [isCartOpen, setIsCartOpen] = useState(false)

  // Orders and Virtual numbers state
  const [orders, _setOrders] = useState<Order[]>(() =>
    apiService.getCustomerOrders(),
  )
  const [virtualOrders, setVirtualOrders] = useState<VirtualNumberOrder[]>(() =>
    apiService.getCustomerVirtualOrders(),
  )

  // Active Tab from URL query param or default 'overview'
  const tabParam = searchParams.get('tab') as ProfileTabId | null
  const validTabs: ProfileTabId[] = [
    'overview',
    'loyalty',
    'personal',
    'favorites',
    'security',
    'orders',
    'reviews',
    'numbers',
    'products',
    'wallet',
    'referral',
    'support',
    'notifications',
    'settings',
  ]
  const [activeTab, setActiveTab] = useState<ProfileTabId>(() => {
    if (tabParam && validTabs.includes(tabParam)) return tabParam
    return 'overview'
  })

  // Sync tab with URL
  const handleSelectTab = (tabId: string) => {
    if (tabId === 'loyalty' && loyaltyStatus === 'coming_soon') {
      setToastMsg({
        type: 'info',
        text: '🌟 بخش باشگاه مشتریان و سطوح وفاداری VIP به زودی رونمایی خواهد شد.',
      })
      return
    }
    const valid = tabId as ProfileTabId
    if (validTabs.includes(valid)) {
      setActiveTab(valid)
      setSearchParams({ tab: valid })
    }
  }

  // Load customer profile
  const refreshProfile = async () => {
    try {
      const p = await apiService.getCustomerProfile()
      setCustomer(p)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refreshProfile()
  }, [])

  // Listen to tabParam changes
  useEffect(() => {
    setActiveTab(
      tabParam && validTabs.includes(tabParam) ? tabParam : 'overview',
    )
  }, [tabParam])

  // Count active number sessions
  const activeNumbersCount = useMemo(() => {
    return virtualOrders.filter(
      (v) => v.status === 'PENDING' || v.status === 'RECEIVED',
    ).length
  }, [virtualOrders])

  // Count pending product orders
  const pendingOrdersCount = useMemo(() => {
    return orders.filter(
      (o) =>
        o.status === 'PENDING_PAYMENT' ||
        o.status === 'PROCESSING' ||
        o.status === 'OPERATOR_QUEUE' ||
        o.status === 'WAITING_CUSTOMER_2FA',
    ).length
  }, [orders])

  const [supportBadgeCount, setSupportBadgeCount] = useState<number>(0)
  const [loyaltyStatus, setLoyaltyStatus] = useState<
    'active' | 'coming_soon' | 'disabled'
  >('active')
  const [referralStatus, setReferralStatus] = useState<
    'active' | 'coming_soon' | 'disabled'
  >('active')
  const [referralStats, setReferralStats] = useState<any>(null)
  const [toastMsg, setToastMsg] = useState<{
    type: 'info' | 'error' | 'success'
    text: string
  } | null>(null)

  useEffect(() => {
    if (customer?.phone) {
      apiService
        .getCustomerLoyaltyProfile(customer.phone)
        .then((p) => {
          if (p?.system_status) {
            setLoyaltyStatus(p.system_status)
          }
        })
        .catch(() => {})

      apiService
        .getReferralStats(customer.phone)
        .then((ref) => {
          if (ref?.system_status) {
            setReferralStatus(ref.system_status)
          }
          if (ref) {
            setReferralStats(ref)
          }
        })
        .catch(() => {})
    }
  }, [customer?.phone])

  useEffect(() => {
    const handleSync = () => {
      if (customer?.phone) {
        apiService
          .getCustomerLoyaltyProfile(customer.phone)
          .then((p) => {
            if (p?.system_status) setLoyaltyStatus(p.system_status)
          })
          .catch(() => {})
        apiService
          .getReferralStats(customer.phone)
          .then((ref) => {
            if (ref?.system_status) setReferralStatus(ref.system_status)
            if (ref) setReferralStats(ref)
          })
          .catch(() => {})
      }
    }
    window.addEventListener('anahix:loyalty:updated', handleSync)
    window.addEventListener('anahix:referral:updated', handleSync)
    return () => {
      window.removeEventListener('anahix:loyalty:updated', handleSync)
      window.removeEventListener('anahix:referral:updated', handleSync)
    }
  }, [customer?.phone])

  useEffect(() => {
    if (activeTab === 'loyalty' && loyaltyStatus === 'disabled') {
      setActiveTab('overview')
      setSearchParams({ tab: 'overview' })
      setToastMsg({
        type: 'info',
        text: 'باشگاه مشتریان در حال حاضر غیرفعال است.',
      })
    }
    if (activeTab === 'referral' && referralStatus === 'disabled') {
      setActiveTab('overview')
      setSearchParams({ tab: 'overview' })
      setToastMsg({
        type: 'info',
        text: 'سیستم همکاری در فروش در حال حاضر غیرفعال است.',
      })
    }
  }, [activeTab, loyaltyStatus, referralStatus])

  useEffect(() => {
    if (customer) {
      apiService
        .getMyTickets()
        .then((tList) => {
          const count = tList.filter((t) => t.status === 'awaiting_user').length
          setSupportBadgeCount(count)
        })
        .catch(() => {})
    }
  }, [customer])

  const handleLogout = () => {
    apiService.removeCustomerToken()
    setCustomer(null)
    navigate('/')
  }

  const handleWalletSuccess = (newBalance: number) => {
    if (customer) {
      setCustomer({ ...customer, balance_toman: newBalance })
    }
  }

  const tabs: TabDefinition[] = [
    {
      id: 'overview',
      label: 'نمای کلی حساب',

      icon: LayoutDashboard,
      group: 'general',
    },
    {
      id: 'personal',
      label: 'اطلاعات کاربری',

      icon: UserCheck,
      group: 'general',
    },
    {
      id: 'favorites',
      label: 'نشان‌شده‌ها و علاقه‌مندی‌ها',

      icon: Heart,
      group: 'general',
    },
    {
      id: 'security',
      label: 'امنیت و نشست‌ها',

      icon: Shield,
      group: 'general',
    },
    {
      id: 'orders',
      label: 'سفارش‌ها و تاریخچه',

      icon: Package,
      badge: pendingOrdersCount > 0 ? pendingOrdersCount : undefined,
      group: 'services',
    },
    {
      id: 'reviews',
      label: 'نظرات و بازخوردهای من',

      icon: Star,
      group: 'services',
    },
    {
      id: 'numbers',
      label: 'شماره‌های مجازی من',

      icon: Radio,
      badge: activeNumbersCount > 0 ? activeNumbersCount : undefined,
      group: 'services',
    },
    {
      id: 'products',
      label: 'اشتراک‌ها و لایسنس‌ها',

      icon: Sparkles,
      group: 'services',
    },
    {
      id: 'wallet',
      label: 'کیف پول و موجودی',

      icon: Wallet,
      group: 'financial',
    },
    ...(loyaltyStatus !== 'disabled'
      ? [
          {
            id: 'loyalty' as const,
            label: 'باشگاه مشتریان و VIP',

            icon: Crown,
            badge:
              loyaltyStatus === 'coming_soon'
                ? 'به‌زودی'
                : customer?.tier === 'gold'
                  ? 'طلایی 👑'
                  : customer?.tier === 'silver'
                    ? 'نقره‌ای ⭐'
                    : customer?.tier === 'diamond'
                      ? 'الماسی 💎'
                      : 'VIP',
            group: 'financial' as const,
          },
        ]
      : []),
    ...(referralStatus !== 'disabled'
      ? [
          {
            id: 'referral' as const,
            label: 'همکاری در فروش و معرف',

            icon: Gift,
            badge:
              referralStatus === 'coming_soon'
                ? 'به‌زودی'
                : referralStats?.commission_rate_percent
                  ? `${toPersianDigits(referralStats.commission_rate_percent)}٪`
                  : undefined,
            group: 'financial' as const,
          },
        ]
      : []),
    {
      id: 'support',
      label: 'پشتیبانی و تیکت‌ها',

      icon: MessageSquare,
      badge: supportBadgeCount > 0 ? supportBadgeCount : undefined,
      group: 'system',
    },
    {
      id: 'notifications',
      label: 'اعلان‌ها و اطلاع‌رسانی',

      icon: Bell,
      group: 'system',
    },
    {
      id: 'settings',
      label: 'تنظیمات سامانه',

      icon: Settings,
      group: 'system',
    },
  ]

  const activeTabDef = tabs.find((t) => t.id === activeTab) || tabs[0]

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans pb-20 transition-colors duration-200">
      <Header
        activeOrdersCount={pendingOrdersCount + activeNumbersCount}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {toastMsg && (
        <div className="fixed top-6 left-6 z-50 px-4 py-3 rounded-surface border border-border/80 bg-card text-foreground shadow-overlay flex items-center gap-3 animate-in fade-in slide-in-from-top-4 text-xs font-bold">
          <Sparkles className="w-4 h-4 text-brand shrink-0" />
          <span>{toastMsg.text}</span>
          <button
            type="button"
            onClick={() => setToastMsg(null)}
            className="p-1 rounded-control text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <div className="grid items-start gap-5 lg:grid-cols-[16rem_minmax(0,1fr)]">
          <ProfileNavigation
            customer={customer}
            setCustomer={setCustomer}
            tabs={tabs}
            activeTab={activeTab}
            handleSelectTab={handleSelectTab}
            handleLogout={handleLogout}
          />
          <section className="profile-workspace min-w-0 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="grid size-10 place-items-center bg-primary text-primary-foreground rounded-control">
                <activeTabDef.icon className="size-5" />
              </span>
              <h1
                aria-live="polite"
                className="text-base sm:text-xl font-bold me-auto"
              >
                {activeTabDef.label}
              </h1>
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-xs h-10 px-3 border border-border bg-card rounded-control hover:bg-muted"
              >
                بازگشت به فروشگاه
                <ChevronLeft className="size-4" />
              </Link>
            </div>
            {loading ? (
              <div className="rounded-2xl border border-border bg-card p-12 shadow-surface">
                <LoadingState
                  message="در حال بارگذاری اطلاعات حساب کاربری..."
                  minHeight="40vh"
                />
              </div>
            ) : customer ? (
              <Suspense
                fallback={
                  <LoadingState message="در حال بارگذاری…" minHeight="14rem" />
                }
              >
                {activeTab === 'overview' && (
                  <ProfileOverviewTab
                    customer={customer}
                    orders={orders}
                    virtualOrders={virtualOrders}
                    onSelectTab={handleSelectTab}
                    onOpenWalletModal={() => setIsWalletModalOpen(true)}
                  />
                )}

                {activeTab === 'personal' && (
                  <ProfilePersonalTab
                    customer={customer}
                    onProfileUpdated={(updated) => setCustomer(updated)}
                  />
                )}

                {activeTab === 'favorites' && <ProfileFavoritesTab />}

                {activeTab === 'security' && (
                  <ProfileSecurityTab
                    customer={customer}
                    onLogout={handleLogout}
                  />
                )}

                {activeTab === 'orders' && (
                  <ProfileOrdersTab
                    orders={orders}
                    virtualOrders={virtualOrders}
                    customer={customer}
                  />
                )}

                {activeTab === 'reviews' && <ProfileReviewsTab />}

                {activeTab === 'numbers' && (
                  <ProfileNumberSessionsTab
                    virtualOrders={virtualOrders}
                    onUpdateVirtualOrders={(updatedList) =>
                      setVirtualOrders(updatedList)
                    }
                  />
                )}

                {activeTab === 'products' && (
                  <ProfileProductsTab orders={orders} />
                )}

                {activeTab === 'wallet' && (
                  <ProfileWalletTab
                    customer={customer}
                    onOpenTopupModal={() => setIsWalletModalOpen(true)}
                  />
                )}

                {activeTab === 'loyalty' &&
                  (loyaltyStatus === 'coming_soon' ? (
                    <div className="p-12 rounded-surface border border-border/80 bg-card text-center space-y-4">
                      <div className="w-14 h-14 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto border border-amber-500/20">
                        <Crown className="w-7 h-7" />
                      </div>
                      <div className="space-y-1.5 max-w-md mx-auto">
                        <h3 className="text-base font-black text-foreground">
                          باشگاه مشتریان VIP به‌زودی فعال می‌شود
                        </h3>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          سیستم ارتقای سطح و تخفیف‌های ویژه باشگاه مشتریان به
                          زودی در دسترس شما قرار خواهد گرفت.
                        </p>
                      </div>
                    </div>
                  ) : loyaltyStatus !== 'disabled' ? (
                    <ProfileLoyaltyTab
                      customer={customer}
                      onReloadCustomer={refreshProfile}
                    />
                  ) : null)}

                {activeTab === 'referral' &&
                  (referralStatus === 'coming_soon' ? (
                    <div className="p-12 rounded-surface border border-border/80 bg-card text-center space-y-4">
                      <div className="w-14 h-14 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto border border-amber-500/20">
                        <Gift className="w-7 h-7" />
                      </div>
                      <div className="space-y-1.5 max-w-md mx-auto">
                        <h3 className="text-base font-black text-foreground">
                          سیستم همکاری در فروش به‌زودی فعال می‌شود
                        </h3>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          امکان دریافت لینک اختصاصی معرف و دریافت پورسانت از هر
                          خرید موفق دوستان به زودی در دسترس قرار می‌گیرد.
                        </p>
                      </div>
                    </div>
                  ) : referralStatus !== 'disabled' ? (
                    <ProfileReferralTab
                      customer={customer}
                      onBalanceUpdated={(newBal) =>
                        setCustomer((prev) =>
                          prev ? { ...prev, balance_toman: newBal } : null,
                        )
                      }
                    />
                  ) : null)}

                {activeTab === 'support' && (
                  <ProfileSupportTab
                    orders={orders}
                    virtualOrders={virtualOrders}
                  />
                )}

                {activeTab === 'notifications' && <ProfileNotificationsTab />}

                {activeTab === 'settings' && (
                  <ProfileSettingsTab onLogout={handleLogout} />
                )}
              </Suspense>
            ) : (
              /* If customer is null, show guest placeholder with call to action */
              <div className="rounded-2xl border border-border bg-card p-12 text-center space-y-4">
                <div className="h-16 w-16 mx-auto rounded-2xl bg-secondary dark:bg-primary/60 text-primary flex items-center justify-center">
                  <User className="h-8 w-8" />
                </div>
                <div className="space-y-1 max-w-md mx-auto">
                  <h3 className="text-lg font-bold text-foreground">
                    ورود به حساب کاربری {getSiteBrandName('آناهیکس')}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    جهت مشاهده سفارشات، موجودی کیف پول و بخش‌های مختلف حساب
                    کاربری لطفا وارد شوید.
                  </p>
                </div>
                <Button
                  type="button"
                  onClick={() => setIsAuthModalOpen(true)}
                  className="bg-zinc-600 hover:bg-zinc-700 text-white font-bold text-xs gap-2 px-6"
                >
                  <LogIn className="h-4 w-4" />
                  <span>ورود یا ثبت‌نام فوری</span>
                </Button>
              </div>
            )}
            {customer && activeTab === 'overview' && (
              <p className="mx-auto w-fit rounded-full px-4 py-2 bg-white border border-pink-200 text-pink-800 text-center text-xs leading-6">
                برای کسی که دنیا را کمی صورتی‌تر کرد 🤍🎀
              </p>
            )}
          </section>
        </div>
      </main>

      {/* Online Wallet Top-Up Modal */}
      {customer && (
        <WalletTopupModal
          isOpen={isWalletModalOpen}
          onClose={() => setIsWalletModalOpen(false)}
          currentBalance={customer.balance_toman}
          onSuccess={handleWalletSuccess}
        />
      )}

      {/* Auth Modal for guest state */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={(profile) => {
          setCustomer(profile)
          refreshProfile()
        }}
      />

      {/* Cart Drawer for Profile Header Action */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        customer={customer}
        payments={[]}
        onSubmit={async () => {
          setIsCartOpen(false)
          refreshProfile()
        }}
      />
    </div>
  )
}

export default UserProfilePage
