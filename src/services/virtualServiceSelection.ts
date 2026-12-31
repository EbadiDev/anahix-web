import type { VirtualNumberService } from '../types'
import { apiService } from './api'

export type ServiceSelection = {
  show_all: boolean
  selected: string[]
}
export type ServiceCatalog = ServiceSelection & {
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
  const { code, data, msg } = await response.json()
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
