import type { VirtualNumberCountry, VirtualNumberService } from '../types'
import { apiService } from './api'

export type ServiceSelection = {
  margins?: Record<string, number>
  show_all: boolean
  selected: string[]
  rules?: Record<string, Record<string, string[]>>
}
export type ServiceCatalog = ServiceSelection & {
  usd_rate: number
  default_margin: number
  services: VirtualNumberService[]
}

export async function virtualServiceSelection(): Promise<ServiceCatalog>
export async function virtualServiceSelection(
  selection: ServiceSelection,
): Promise<ServiceSelection>
export async function virtualServiceSelection(selection?: ServiceSelection) {
  const response = await fetch('/api/v1/admin/virtual-numbers/services', {
    method: selection ? 'POST' : 'GET',
    headers: {
      Authorization: `Bearer ${apiService.getAdminToken()}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(selection),
  })
  const { code, data, msg } = (await response.json().catch(() => null)) ?? {}
  if (
    !response.ok ||
    code !== 200 ||
    typeof data?.show_all !== 'boolean' ||
    !Array.isArray(data.selected) ||
    (!selection && !Array.isArray(data.services))
  ) {
    throw new Error(msg || 'پاسخ فهرست سرویس‌ها معتبر نیست.')
  }
  return data
}

export async function getAdminVirtualCountries(
  slug: string,
): Promise<VirtualNumberCountry[]> {
  const response = await fetch(
    `/api/v1/admin/virtual-numbers/countries?service=${encodeURIComponent(slug)}`,
    {
      headers: { Authorization: `Bearer ${apiService.getAdminToken()}` },
      cache: 'no-store',
    },
  )
  const json = await response.json().catch(() => null)
  if (!response.ok || json?.code !== 200 || !Array.isArray(json.data))
    throw new Error(json?.msg || 'دریافت کشورها و اپراتورها ناموفق بود.')
  return json.data
}
