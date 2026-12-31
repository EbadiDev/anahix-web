import { NumberOrders } from '../../components/admin/NumberOrders'
import './workspace.css'
import {
  Boxes,
  ChartNoAxesCombined,
  ListChecks,
  MessagesSquare,
  Package,
} from 'lucide-react'
import type React from 'react'
import { lazy, Suspense, useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import type { SettingsSubTab } from '../../components/admin/AdminCoreSettingsView'
import {
  AdminSidebar,
  type AdminTabType,
} from '../../components/admin/AdminSidebar'
import { Header } from '../../components/Header'
import { type AdminIdentity, adminTabs } from '../../features/admin/navigation'
import { apiService } from '../../services/api'

const AdminAnnouncementsView = lazy(() =>
  import('../../components/admin/AdminAnnouncementsView').then((module) => ({
    default: module.AdminAnnouncementsView,
  })),
)
const AdminBannersView = lazy(() =>
  import('../../components/admin/AdminBannersView').then((module) => ({
    default: module.AdminBannersView,
  })),
)
const AdminBIAnalyticsView = lazy(() =>
  import('../../components/admin/AdminBIAnalyticsView').then((module) => ({
    default: module.AdminBIAnalyticsView,
  })),
)
const AdminCalendarView = lazy(() =>
  import('../../components/admin/AdminCalendarView').then((module) => ({
    default: module.AdminCalendarView,
  })),
)
const AdminContentView = lazy(() =>
  import('../../components/admin/AdminContentView').then((module) => ({
    default: module.AdminContentView,
  })),
)
const AdminCoreSettingsView = lazy(() =>
  import('../../components/admin/AdminCoreSettingsView').then((module) => ({
    default: module.AdminCoreSettingsView,
  })),
)
const AdminCouponsView = lazy(() =>
  import('../../components/admin/AdminCouponsView').then((module) => ({
    default: module.AdminCouponsView,
  })),
)
const AdminLoyaltyTiersView = lazy(() =>
  import('../../components/admin/AdminLoyaltyTiersView').then((module) => ({
    default: module.AdminLoyaltyTiersView,
  })),
)
const AdminOperationsCenterView = lazy(() =>
  import('../../components/admin/AdminOperationsCenterView').then((module) => ({
    default: module.AdminOperationsCenterView,
  })),
)
const AdminOrdersTableView = lazy(() =>
  import('../../components/admin/AdminOrdersTableView').then((module) => ({
    default: module.AdminOrdersTableView,
  })),
)
const AdminSupportAndReviewsView = lazy(() =>
  import('../../components/admin/AdminSupportAndReviewsView').then(
    (module) => ({ default: module.AdminSupportAndReviewsView }),
  ),
)
const AdminUsersView = lazy(() =>
  import('../../components/admin/AdminUsersView').then((module) => ({
    default: module.AdminUsersView,
  })),
)
export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate()
  const [params, updateParams] = useSearchParams()
  const requested = params.get('tab')

  const activeTab = adminTabs.find((tab) => tab === requested) ?? 'bi-analytics'
  const settingsSubTabByAdminTab: Partial<
    Record<AdminTabType, SettingsSubTab>
  > = {
    settings: 'branding-seo',
    billing: 'billing',
    'sms-gateway': 'sms',
    system: 'gateways',
    'audit-logs': 'audit-logs',
    'settings-branding': 'branding-seo',
    'settings-menus': 'site-menus',
    'settings-apikeys': 'apikeys',
    'settings-billing': 'billing',
    'settings-sms': 'sms',
    'settings-gateways': 'gateways',
    'settings-auth': 'auth',
    'settings-audit': 'audit-logs',
  }
  const activeSettingsSubTab = settingsSubTabByAdminTab[activeTab]
  const setActiveTab = (tab: AdminTabType) => {
    updateParams({ tab })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)
  const [adminUser, setAdminUser] = useState<AdminIdentity | null>(null)
  const [reviewsPendingCount, setReviewsPendingCount] = useState<number>(0)
  const [ticketsPendingCount, setTicketsPendingCount] = useState<number>(0)
  const [queueCount, setQueueCount] = useState<number>(0)

  // Unified Auth Guard: admin APIs accept the authenticated customer token for is_admin accounts.
  useEffect(() => {
    const initAdminSession = async () => {
      if (!apiService.isCustomerLoggedIn()) {
        navigate('/', { replace: true })
        return
      }
      const profile = await apiService.getCustomerProfile()
      if (!profile?.is_admin) {
        navigate('/', { replace: true })
        return
      }
      apiService.setCustomerUser(profile)
      setAdminUser({
        username: profile.email || profile.phone || 'admin',
        full_name: profile.full_name || 'مدیر سیستم',
      })
    }

    initAdminSession()
  }, [navigate])

  const handleLogout = () => {
    apiService.removeCustomerToken()
    apiService.clearAdminToken()
    navigate('/')
  }

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-background text-foreground flex font-sans transition-colors duration-200"
    >
      {/* Responsive Admin Sidebar */}
      <AdminSidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        adminUser={adminUser}
        queueCount={queueCount}
        ticketsPendingCount={ticketsPendingCount}
        reviewsPendingCount={reviewsPendingCount}
        vnEnabled={true}
        vnStatus="active"
        deliveryEnabled={false}
        deliveryStatus="active"
        onLogout={handleLogout}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Unified Header with Profile, Wallet, and Mobile Menu Toggle */}
        <Header
          hideNavLinks
          hideAnnouncementBar
          onToggleMobileMenu={() => setIsMobileSidebarOpen(true)}
        />

        {/* View Content Container */}
        <main className="admin-workspace max-w-[1440px] w-full mx-auto px-3 sm:px-6 lg:px-7 py-5 flex-1 min-w-0">
          <nav
            data-glass="surface"
            aria-label="دسترسی سریع مدیریت"
            className="mb-5 grid grid-cols-5 gap-1 rounded-surface border border-border bg-card p-1.5 shadow-surface"
          >
            {(
              [
                {
                  id: 'bi-analytics',
                  title: 'نمای کلی',
                  icon: ChartNoAxesCombined,
                },
                { id: 'queue', title: 'صف کار', icon: ListChecks },
                { id: 'all-orders', title: 'سفارش‌ها', icon: Package },
                { id: 'products', title: 'محصولات', icon: Boxes },
                { id: 'support', title: 'پشتیبانی', icon: MessagesSquare },
              ] as const
            ).map(({ id, title, icon: Icon }) => {
              const selected =
                activeTab === id ||
                (id === 'support' &&
                  ['tickets', 'reviews'].includes(activeTab)) ||
                (id === 'products' &&
                  ['delivery', 'virtual-numbers'].includes(activeTab))
              return (
                <button
                  key={id}
                  type="button"
                  aria-current={selected ? 'page' : undefined}
                  onClick={() => setActiveTab(id)}
                  className="min-w-0 py-2 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 text-[10px] sm:text-xs rounded-control font-bold text-muted-foreground hover:bg-muted aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground transition-colors"
                >
                  <Icon className="size-4" />
                  {title}
                </button>
              )
            })}
          </nav>
          <Suspense
            fallback={
              <p
                role="status"
                className="p-6 text-center text-muted-foreground"
              >
                در حال بارگذاری بخش مدیریت…
              </p>
            }
          >
            {activeTab === 'bi-analytics' && <AdminBIAnalyticsView />}

            {/* TAB: JALALI CALENDAR & HOLIDAYS */}
            {activeTab === 'calendar' && <AdminCalendarView />}

            {/* TAB: BANNERS & PROMOTIONS MANAGEMENT */}
            {activeTab === 'banners' && <AdminBannersView />}

            {/* TAB: ANNOUNCEMENTS & POPUP BROADCAST ENGINE (STANDALONE DESK) */}
            {activeTab === 'announcements' && <AdminAnnouncementsView />}

            {/* TAB: COUPONS & DISCOUNT ENGINE */}
            {activeTab === 'coupons' && <AdminCouponsView />}

            {/* TAB: VIP CLUB & LOYALTY TIERS */}
            {activeTab === 'loyalty-tiers' && <AdminLoyaltyTiersView />}

            {/* TAB: 360-DEGREE USER MANAGEMENT */}
            {activeTab === 'users' && <AdminUsersView />}

            {/* TAB: ENHANCED ALL-ORDERS MANAGEMENT TABLE */}
            {activeTab === 'all-orders' && (
              <>
                <NumberOrders />
                <AdminOrdersTableView />
              </>
            )}

            {/* TAB: BLOG & KNOWLEDGE BASE SEO ENGINE */}
            {activeTab === 'content' && <AdminContentView />}

            {/* UNIFIED OPERATIONS, PRODUCTS & DELIVERY DESK */}
            {(activeTab === 'products' ||
              activeTab === 'delivery' ||
              activeTab === 'queue' ||
              activeTab === 'virtual-numbers') && (
              <AdminOperationsCenterView
                onSectionChange={setActiveTab}
                initialTab={
                  activeTab === 'delivery'
                    ? 'bot-settings'
                    : activeTab === 'queue'
                      ? 'queue'
                      : activeTab === 'virtual-numbers'
                        ? 'virtual-numbers'
                        : 'products'
                }
                onQueueCountUpdated={setQueueCount}
              />
            )}

            {/* TAB: SUPPORT, TICKETS & REVIEWS (UNIFIED CUSTOMER RELATIONS DESK) */}
            {(activeTab === 'support' ||
              activeTab === 'tickets' ||
              activeTab === 'reviews') && (
              <AdminSupportAndReviewsView
                adminUser={adminUser}
                initialTab={activeTab === 'reviews' ? 'reviews' : 'tickets'}
                onTicketsCountUpdated={setTicketsPendingCount}
                onReviewsStatsUpdated={(stats) =>
                  setReviewsPendingCount(stats.pending_reviews)
                }
              />
            )}

            {/* TAB: SYSTEM & CORE CONFIGURATION (UNIFIED SETTINGS DESK) */}
            {activeSettingsSubTab && (
              <AdminCoreSettingsView
                key={activeSettingsSubTab}
                initialSubTab={activeSettingsSubTab}
              />
            )}
          </Suspense>
        </main>
      </div>
    </div>
  )
}
