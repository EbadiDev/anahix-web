import {
  BellRing,
  Boxes,
  Calendar as CalendarIcon,
  Crown,
  FileText,
  Headphones,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  ReceiptText,
  Settings,
  Ticket,
  UserCheck,
  Users,
  X,
} from 'lucide-react'
import type React from 'react'
import { createPortal } from 'react-dom'

export type AdminTabType =
  | 'bi-analytics'
  | 'calendar'
  | 'banners'
  | 'announcements'
  | 'coupons'
  | 'loyalty-tiers'
  | 'users'
  | 'all-orders'
  | 'queue'
  | 'support'
  | 'tickets'
  | 'reviews'
  | 'content'
  | 'delivery'
  | 'virtual-numbers'
  | 'products'
  | 'settings'

interface AdminSidebarProps {
  activeTab: AdminTabType
  onSelectTab: (tab: AdminTabType) => void
  adminUser: any
  queueCount: number
  ticketsPendingCount?: number
  reviewsPendingCount?: number
  vnEnabled?: boolean
  vnStatus?: 'active' | 'error' | 'disabled'
  deliveryEnabled?: boolean
  deliveryStatus?: 'active' | 'error' | 'disabled'
  onLogout: () => void
  isMobileOpen: boolean
  onCloseMobile: () => void
}

interface NavItem {
  id: AdminTabType
  title: string
  icon: React.ElementType
  badge?: number | string
  pulse?: boolean
  pulseColor?: 'emerald' | 'rose' | 'amber'
}

interface NavGroup {
  label: string
  items: NavItem[]
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeTab,
  onSelectTab,
  adminUser,
  queueCount,
  ticketsPendingCount,
  reviewsPendingCount,
  vnEnabled: _vnEnabled,
  vnStatus: _vnStatus = 'active',
  deliveryEnabled,
  deliveryStatus = 'active',
  onLogout,
  isMobileOpen,
  onCloseMobile,
}) => {
  const groups: NavGroup[] = [
    {
      label: 'میز کار',
      items: [
        {
          id: 'bi-analytics',
          title: 'داشبورد مدیریتی',
          icon: LayoutDashboard,
        },
        {
          id: 'calendar',
          title: 'تقویم رویدادها',
          icon: CalendarIcon,
        },
        {
          id: 'banners',
          title: 'بنرها و اسلایدر',
          icon: ImageIcon,
        },
        {
          id: 'announcements',
          title: 'اعلان‌ها و پیام‌ها',
          icon: BellRing,
        },
        {
          id: 'coupons',
          title: 'کدهای تخفیف',
          icon: Ticket,
        },
        {
          id: 'loyalty-tiers',
          title: 'باشگاه مشتریان و همکاری',
          icon: Crown,
        },
      ],
    },
    {
      label: 'عملیات و فروش',
      items: [
        {
          id: 'products',
          title: 'عملیات و محصولات',
          icon: Boxes,
          badge: queueCount > 0 ? queueCount : undefined,
          pulse: deliveryEnabled,
          pulseColor: deliveryStatus === 'error' ? 'rose' : 'emerald',
        },
        {
          id: 'all-orders',
          title: 'سفارش‌ها و تراکنش‌ها',
          icon: ReceiptText,
        },
      ],
    },
    {
      label: 'کاربران و پشتیبانی',
      items: [
        {
          id: 'users',
          title: 'مدیریت کاربران',
          icon: Users,
        },
        {
          id: 'support',
          title: 'پشتیبانی و نظرات',
          icon: Headphones,
          badge:
            (ticketsPendingCount || 0) + (reviewsPendingCount || 0) > 0
              ? (ticketsPendingCount || 0) + (reviewsPendingCount || 0)
              : undefined,
          pulse: Boolean(
            (ticketsPendingCount || 0) + (reviewsPendingCount || 0) > 0,
          ),
        },
      ],
    },
    {
      label: 'محتوا',
      items: [
        {
          id: 'content',
          title: 'محتوای وبلاگ',
          icon: FileText,
        },
      ],
    },
    {
      label: 'سیستم',
      items: [
        {
          id: 'settings',
          title: 'تنظیمات سیستم',
          icon: Settings,
        },
      ],
    },
  ]

  const handleNavClick = (tabId: AdminTabType) => {
    onSelectTab(tabId)
    onCloseMobile()
  }

  const sidebarContent = (
    <div className="flex flex-col h-full bg-card border-l border-border/80 text-foreground select-none">
      {/* Mobile Drawer Close Bar */}
      <div className="lg:hidden p-3 border-b border-border/60 flex items-center justify-between">
        <span className="text-xs font-bold text-muted-foreground">
          منوی مدیریت
        </span>
        <button
          type="button"
          onClick={onCloseMobile}
          className="p-1.5 rounded-control text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
          aria-label="بستن منو"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Groups - Clean, Readable and Free of Truncate Cuts */}
      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-3.5 scrollbar-thin">
        {groups.map((group) => (
          <div key={group.label} className="space-y-0.5">
            <div className="px-2.5 pb-0.5 text-[10px] font-black text-muted-foreground/80 tracking-wider uppercase">
              {group.label}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon
                const isActive = activeTab === item.id

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    title={item.title}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-control text-right duration-motion ease-motion transition-all group relative cursor-pointer active:scale-[0.98] ${
                      isActive
                        ? 'bg-primary text-primary-foreground font-black shadow-control'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <div
                        className={`w-6 h-6 rounded-control flex items-center justify-center shrink-0 transition-colors ${
                          isActive
                            ? 'bg-primary-foreground/15 text-primary-foreground'
                            : 'bg-secondary text-secondary-foreground border border-border/40 group-hover:text-foreground'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0 flex-1 text-right">
                        <div className="text-[11.5px] font-bold leading-tight truncate">
                          {item.title}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 pr-1.5">
                      {item.badge !== undefined && (
                        <span
                          className={`px-1.5 py-0.2 rounded-control text-[10px] font-bold ${
                            isActive
                              ? 'bg-primary-foreground/20 text-primary-foreground'
                              : 'bg-brand/20 text-brand border border-brand/30 font-black'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                      {item.pulse && (
                        <span
                          className={`w-2 h-2 rounded-full animate-pulse ${
                            item.pulseColor === 'rose'
                              ? 'bg-rose-500 shadow-xs shadow-rose-500/50'
                              : item.pulseColor === 'amber'
                                ? 'bg-amber-500 shadow-xs shadow-amber-500/50'
                                : 'bg-emerald-400 shadow-xs shadow-emerald-400/50'
                          }`}
                        />
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Admin Profile & Server Status */}
      <div className="p-2.5 border-t border-border/60 bg-muted/20 space-y-2">
        <div className="flex items-center justify-between p-1.5 rounded-control bg-card border border-border/60 shadow-surface">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-control bg-secondary text-brand flex items-center justify-center font-bold text-xs shrink-0 border border-border/60 shadow-control">
              <UserCheck className="w-4 h-4" />
            </div>
            <div className="min-w-0 text-right">
              <div className="text-xs font-bold text-foreground truncate">
                {adminUser?.full_name || 'مدیر سیستم'}
              </div>
              <div className="text-[10px] text-muted-foreground truncate flex items-center gap-1 font-latin">
                <span>@{adminUser?.username || 'admin'}</span>
                <span>•</span>
                <span className="text-brand font-semibold font-sans">
                  {adminUser?.role === 'super_admin' ? 'مدیر کل' : 'اپراتور'}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            title="خروج از پنل مدیریت"
            className="p-1.5 rounded-control text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-between px-1 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>سرور آنلاین (:8080)</span>
          </span>
          <span className="font-latin text-[10px] text-muted-foreground">
            v2.5 Pro
          </span>
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block w-60 h-screen sticky top-0 shrink-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isMobileOpen &&
        createPortal(
          <div
            className="fixed inset-0 lg:hidden flex"
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              width: '100vw',
              height: '100vh',
              zIndex: 2147483600,
            }}
            dir="rtl"
          >
            <div
              className="fixed inset-0 bg-black/75 backdrop-blur-md transition-opacity animate-in fade-in"
              onClick={onCloseMobile}
            />
            <div className="relative w-80 max-w-[85vw] h-full z-10 shadow-2xl animate-in slide-in-from-right duration-200">
              {sidebarContent}
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
