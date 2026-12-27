import type React from 'react'
import { useLogout } from '../../components/LogoutButton'
import { SidebarProfileAvatar } from '../../components/profile/SidebarProfileAvatar'
import type { CustomerProfile } from '../../types'
import { toPersianDigits } from '../../utils/formatters'
export type ProfileTabId =
  | 'overview'
  | 'loyalty'
  | 'personal'
  | 'favorites'
  | 'security'
  | 'orders'
  | 'reviews'
  | 'numbers'
  | 'products'
  | 'wallet'
  | 'referral'
  | 'support'
  | 'notifications'
  | 'settings'

export interface TabDefinition {
  id: ProfileTabId
  label: string

  icon: React.ComponentType<{ className?: string }>
  badge?: string | number
  group: 'general' | 'services' | 'financial' | 'system'
}

interface Props {
  customer: CustomerProfile | null
  setCustomer: (customer: CustomerProfile) => void
  tabs: TabDefinition[]
  activeTab: ProfileTabId
  handleSelectTab: (id: string) => void
  handleLogout: () => void
}
export function ProfileNavigation({
  customer,
  setCustomer,
  tabs,
  activeTab,
  handleSelectTab,
  handleLogout,
}: Props) {
  const logout = useLogout({ onLogout: handleLogout })
  return (
    <aside
      data-glass="surface"
      className="rounded-surface border border-border bg-card shadow-surface lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto"
    >
      {customer && (
        <div className="p-4">
          <SidebarProfileAvatar
            customer={customer}
            onProfileUpdated={setCustomer}
            onNavigateToPersonal={() => handleSelectTab('personal')}
          />
        </div>
      )}
      <nav aria-label="بخش‌های حساب" className="hidden lg:block px-3 pb-3">
        {(['general', 'services', 'financial', 'system'] as const).map(
          (group) => (
            <div key={group} className="border-t border-border py-2">
              <p className="px-3 py-2 text-xs font-medium text-muted-foreground">
                {
                  {
                    general: 'حساب من',
                    services: 'خریدها',
                    financial: 'امور مالی',
                    system: 'ارتباط و تنظیمات',
                  }[group]
                }
              </p>
              {tabs
                .filter((tab) => tab.group === group)
                .map(({ id, icon: Icon, label, badge }) => (
                  <button
                    type="button"
                    key={id}
                    onClick={() => handleSelectTab(id)}
                    aria-current={activeTab === id ? 'page' : undefined}
                    className="w-full flex items-center gap-2.5 rounded-control px-3 min-h-10 text-xs font-semibold hover:bg-muted aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
                  >
                    <Icon className="size-4" />
                    {label}
                    {badge && (
                      <span className="ms-auto text-[11px]">
                        {typeof badge === 'number'
                          ? toPersianDigits(badge)
                          : badge}
                      </span>
                    )}
                  </button>
                ))}
            </div>
          ),
        )}
      </nav>
      <div
        className={`lg:hidden p-2 flex gap-2 ${customer ? 'border-t border-border' : ''}`}
      >
        <select
          aria-label="انتخاب بخش حساب"
          value={activeTab}
          onChange={(event) => handleSelectTab(event.target.value)}
          className="flex-1 min-w-0 rounded-control h-11 bg-muted text-foreground text-xs font-bold px-2"
        >
          {tabs.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => handleSelectTab('support')}
          className="px-3 rounded-control bg-secondary text-xs"
        >
          پشتیبانی
        </button>
      </div>
      {customer && (
        <div className="border-t border-border p-3">{logout.button}</div>
      )}
      {logout.dialog}
    </aside>
  )
}
