import type React from 'react'
import { lazy, Suspense, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  AdminSidebar,
  type AdminTabType,
} from '../../components/admin/AdminSidebar'

import { Header } from '../../components/Header'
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
  const [activeTab, setActiveTab] = useState<AdminTabType>('bi-analytics')
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)
  const [adminUser, setAdminUser] = useState<any>(null)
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
        role: 'super_admin',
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
        deliveryEnabled={true}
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
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex-1">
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
            {activeTab === 'all-orders' && <AdminOrdersTableView />}

            {/* TAB: BLOG & KNOWLEDGE BASE SEO ENGINE */}
            {activeTab === 'content' && <AdminContentView />}

            {/* UNIFIED OPERATIONS, PRODUCTS & DELIVERY DESK */}
            {(activeTab === 'products' ||
              activeTab === 'delivery' ||
              activeTab === 'queue' ||
              activeTab === 'virtual-numbers') && (
              <AdminOperationsCenterView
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
            {activeTab === 'settings' && <AdminCoreSettingsView />}
            {activeTab === ('billing' as any) && (
              <AdminCoreSettingsView initialSubTab="billing" />
            )}
            {activeTab === ('sms-gateway' as any) && (
              <AdminCoreSettingsView initialSubTab="sms" />
            )}
            {activeTab === ('system' as any) && (
              <AdminCoreSettingsView initialSubTab="gateways" />
            )}
            {activeTab === ('audit-logs' as any) && (
              <AdminCoreSettingsView initialSubTab="audit-logs" />
            )}
          </Suspense>
        </div>
      </div>
    </div>
  )
}
