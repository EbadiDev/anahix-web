import {
  BellRing,
  Boxes,
  Calendar as CalendarIcon,
  ChevronDown,
  CreditCard,
  Crown,
  FileText,
  Globe,
  Headphones,
  History,
  Image as ImageIcon,
  Key,
  KeyRound,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  ReceiptText,
  Settings,
  Smartphone,
  Ticket,
  UserCheck,
  Users,
  X,
} from 'lucide-react'
import type React from 'react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import type {
  AdminIdentity,
  AdminTabType,
} from '../../features/admin/navigation'
import { useDialogFocus } from '../../lib/useDialogFocus'
import { SearchInput } from '../vibefarsi/SearchInput'

export type { AdminTabType } from '../../features/admin/navigation'

interface AdminSidebarProps {
  activeTab: AdminTabType
  onSelectTab: (tab: AdminTabType) => void
  adminUser: AdminIdentity | null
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

interface NavChild {
  id: AdminTabType
  title: string
  icon: React.ElementType
}

interface NavItem {
  id: AdminTabType
  title: string
  icon: React.ElementType
  badge?: number | string
  pulse?: boolean
  pulseColor?: 'emerald' | 'rose' | 'amber'
  children?: NavChild[]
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
  const [query, setQuery] = useState('')
  const [settingsExpanded, setSettingsExpanded] = useState(false)
  const dialogRef = useDialogFocus(isMobileOpen)

  const settingsTabIds: AdminTabType[] = [
    'settings',
    'billing',
    'sms-gateway',
    'system',
    'audit-logs',
    'settings-branding',
    'settings-menus',
    'settings-apikeys',
    'settings-billing',
    'settings-sms',
    'settings-gateways',
    'settings-auth',
    'settings-audit',
  ]
  const isSettingsActive = settingsTabIds.includes(activeTab)

  useEffect(() => {
    if (isSettingsActive) setSettingsExpanded(true)
  }, [isSettingsActive])
  useEffect(() => {
    if (!isMobileOpen) {
      setQuery('')
      return
    }
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile()
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [isMobileOpen, onCloseMobile])
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        !(e.metaKey || e.ctrlKey) ||
        e.code !== 'KeyK' ||
        document.querySelector('.admin-overlay,[aria-modal=true]')
      )
        return
      const field = document.querySelector<HTMLInputElement>(
        'aside input[aria-label="جستجوی بخش‌ها"]',
      )
      if (!field?.getClientRects().length) return
      e.preventDefault()
      field.focus()
      field.select()
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])
  const groups: NavGroup[] = [
    {
      label: 'میز کار',
      items: [
        {
          id: 'bi-analytics',
          title: 'گزارش فروش',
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
          title: 'محصولات و تحویل',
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
          children: [
            {
              id: 'settings-branding',
              title: 'هویت برند، فاوآیکون و سئو',
              icon: Globe,
            },
            {
              id: 'settings-menus',
              title: 'مدیریت منوها، ناوبری و فوتر سایت',
              icon: LayoutTemplate,
            },
            {
              id: 'settings-apikeys',
              title: 'مرکز کلیدهای دسترسی (API Keys)',
              icon: Key,
            },
            {
              id: 'settings-billing',
              title: 'فاکتور رسمی و مشخصات حقوقی',
              icon: ReceiptText,
            },
            {
              id: 'settings-sms',
              title: 'سامانه پیامک و اعتبارسنجی',
              icon: Smartphone,
            },
            {
              id: 'settings-gateways',
              title: 'درگاه‌های پرداخت و سیستم',
              icon: CreditCard,
            },
            {
              id: 'settings-auth',
              title: 'روش‌های ورود و ثبت‌نام (Multi-Auth)',
              icon: KeyRound,
            },
            {
              id: 'settings-audit',
              title: 'لاگ فعالیت مدیران',
              icon: History,
            },
          ],
        },
      ],
    },
  ]

  const handleNavClick = (tabId: AdminTabType) => {
    setQuery('')
    onSelectTab(tabId)
    onCloseMobile()
  }

  const normalize = (v: string) =>
    v
      .replaceAll('ي', 'ی')
      .replaceAll('ك', 'ک')
      .replace(/[\s\u200c]/g, '')
  const normalizedQuery = normalize(query)
  const matchesQuery = (text: string) =>
    !normalizedQuery || normalize(text).includes(normalizedQuery)
  const visibleGroups = groups
    .map((g) => ({
      ...g,
      items: g.items
        .map((item) => {
          if (!item.children?.length) {
            return matchesQuery(g.label + item.title) ? item : null
          }
          const parentMatches = matchesQuery(g.label + item.title)
          const children = item.children.filter(
            (child) =>
              !normalizedQuery ||
              parentMatches ||
              matchesQuery(g.label + child.title),
          )
          if (!normalizedQuery || parentMatches || children.length > 0) {
            return { ...item, children }
          }
          return null
        })
        .filter((item): item is NavItem => Boolean(item)),
    }))
    .filter((g) => g.items.length)
  const sidebarContent = (
    <div
      data-glass="surface"
      className="flex flex-col h-full bg-card border-l border-border/80 text-foreground select-none"
    >
      <div className="hidden lg:flex items-center gap-2 px-5 h-16 shrink-0 border-b border-border">
        <LayoutDashboard className="size-5" />
        <strong className="text-sm">مدیریت فروشگاه</strong>
      </div>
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

      <div className="px-3 pt-3">
        <SearchInput
          value={query}
          onChange={setQuery}
          ariaLabel="جستجوی بخش‌ها"
          placeholder="جستجوی بخش‌ها · Ctrl K"
          debounceMs={180}
        />
      </div>
      <div className="flex-1 overflow-y-auto px-2.5 py-3 divide-y divide-border scrollbar-thin">
        {!visibleGroups.length && (
          <p role="status" className="text-xs text-center p-4">
            بخشی پیدا نشد.
          </p>
        )}
        {visibleGroups.map((group) => (
          <div key={group.label} className="space-y-1 py-2 first:pt-0">
            <div className="px-3 py-1 text-[11px] font-semibold text-muted-foreground">
              {group.label}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon
                const hasChildren = Boolean(item.children?.length)
                const isActive =
                  activeTab === item.id ||
                  (item.id === 'support' &&
                    ['tickets', 'reviews'].includes(activeTab)) ||
                  (item.id === 'products' &&
                    ['queue', 'delivery', 'virtual-numbers'].includes(
                      activeTab,
                    )) ||
                  (hasChildren && isSettingsActive)
                const showChildren =
                  hasChildren && (settingsExpanded || Boolean(normalizedQuery))

                const legacySettingsChildId = (
                  childId: AdminTabType,
                ): AdminTabType[] => {
                  if (childId === 'settings-branding') return ['settings']
                  if (childId === 'settings-billing') return ['billing']
                  if (childId === 'settings-sms') return ['sms-gateway']
                  if (childId === 'settings-gateways') return ['system']
                  if (childId === 'settings-audit') return ['audit-logs']
                  return []
                }

                return (
                  <div key={item.id}>
                    <button
                      aria-current={
                        isActive && !hasChildren ? 'page' : undefined
                      }
                      aria-expanded={hasChildren ? showChildren : undefined}
                      type="button"
                      onClick={() =>
                        hasChildren
                          ? setSettingsExpanded((v) => !v)
                          : handleNavClick(item.id)
                      }
                      title={item.title}
                      className={`w-full flex items-center justify-between px-3 py-2 min-h-11 rounded-control text-right duration-motion ease-motion transition-all group relative cursor-pointer active:scale-[0.98] ${
                        isActive
                          ? hasChildren
                            ? 'bg-muted/70 text-foreground font-black'
                            : 'bg-primary text-primary-foreground font-black shadow-control'
                          : 'text-foreground hover:bg-muted'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <div
                          className={`size-6 rounded-control flex items-center justify-center shrink-0 transition-colors ${
                            isActive
                              ? hasChildren
                                ? 'bg-brand/15 text-brand'
                                : 'bg-primary-foreground/15 text-primary-foreground'
                              : 'text-muted-foreground group-hover:text-foreground'
                          }`}
                        >
                          <Icon className="size-4" />
                        </div>
                        <div className="min-w-0 flex-1 text-right">
                          <div className="text-xs font-semibold leading-5">
                            {item.title}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0 pr-1.5">
                        {hasChildren && (
                          <ChevronDown
                            className={`size-3.5 text-muted-foreground transition-transform ${
                              showChildren ? 'rotate-180' : ''
                            }`}
                          />
                        )}
                        {item.badge !== undefined && (
                          <span
                            className={`px-1.5 py-0.5 rounded-control text-[10px] font-bold ${
                              isActive
                                ? 'bg-primary-foreground/20 text-primary-foreground'
                                : 'bg-brand/20 text-brand border border-brand/30 font-black'
                            }`}
                          >
                            {typeof item.badge === 'number'
                              ? item.badge.toLocaleString('fa')
                              : item.badge}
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
                    {hasChildren && showChildren && (
                      <div className="mt-0.5 mr-3 border-r border-border/60 pr-1 space-y-0.5">
                        {item.children?.map((child) => {
                          const ChildIcon = child.icon
                          const legacyIds = legacySettingsChildId(child.id)
                          const childActive =
                            activeTab === child.id ||
                            legacyIds.includes(activeTab)
                          return (
                            <button
                              key={child.id}
                              aria-current={childActive ? 'page' : undefined}
                              type="button"
                              onClick={() => handleNavClick(child.id)}
                              title={child.title}
                              className={`w-full flex items-center gap-2 px-2.5 py-1.5 min-h-9 rounded-control text-right transition-all cursor-pointer active:scale-[0.98] ${
                                childActive
                                  ? 'bg-primary text-primary-foreground font-black shadow-control'
                                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                              }`}
                            >
                              <ChildIcon className="size-3.5 shrink-0" />
                              <span className="text-[11px] font-semibold leading-5">
                                {child.title}
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </div>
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
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block w-64 h-dvh sticky top-0 shrink-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isMobileOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="منوی مدیریت"
            tabIndex={-1}
            ref={dialogRef}
            className="fixed inset-0 lg:hidden flex"
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              width: '100vw',
              height: '100dvh',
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
