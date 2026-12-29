export const adminTabs = [
  'bi-analytics',
  'calendar',
  'banners',
  'announcements',
  'coupons',
  'loyalty-tiers',
  'products',
  'all-orders',
  'users',
  'support',
  'content',
  'settings',
  'tickets',
  'reviews',
  'queue',
  'delivery',
  'virtual-numbers',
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
] as const
export type AdminTabType = (typeof adminTabs)[number]
export interface AdminIdentity {
  username: string
  full_name: string
}
