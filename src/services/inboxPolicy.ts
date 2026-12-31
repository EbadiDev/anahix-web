import { apiService } from './api'

export const kinds = ['system', 'security', 'loyalty', 'order'] as const
export type InboxPolicy = Record<
  (typeof kinds)[number] | 'enabled' | 'automatic',
  boolean
>

export async function inboxPolicy(next?: InboxPolicy): Promise<InboxPolicy> {
  const res = await fetch('/api/v1/admin/customer-notifications/policy', {
    method: next ? 'PUT' : 'GET',
    headers: {
      Authorization: `Bearer ${apiService.getAdminToken()}`,
      'Content-Type': 'application/json',
    },
    body: next ? JSON.stringify(next) : undefined,
    cache: 'no-store',
  })
  const result = await res.json()
  if (
    !res.ok ||
    result.code !== 200 ||
    !['enabled', 'automatic', ...kinds].every(
      (k) => typeof result.data?.[k] === 'boolean',
    )
  )
    throw new Error(result.msg || 'تنظیمات پیام‌ها در دسترس نیست.')
  return result.data
}
