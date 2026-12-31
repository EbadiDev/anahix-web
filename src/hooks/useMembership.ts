import { useEffect, useState } from 'react'
import { apiService } from '../services/api'
import type { ReferralStats } from '../types'
function mode(value?: string) {
  return value === 'active' || value === 'coming_soon' ? value : 'disabled'
}
export function useMembership(id?: string) {
  const [current, set] = useState<{
    id: string
    loyalty: string
    referral: string
    stats: ReferralStats | null
  }>()
  useEffect(() => {
    if (!id) return
    let revision = 0
    const load = async () => {
      const ticket = ++revision
      const [club, stats] = await Promise.all([
        apiService.getCustomerLoyaltyProfile().catch(() => null),
        apiService.getReferralStats().catch(() => null),
      ])
      if (ticket === revision)
        set({
          id,
          loyalty: mode(club?.system_status),
          referral: mode(stats?.system_status),
          stats,
        })
    }
    const events = [
      'focus',
      'storage',
      'anahix:loyalty:updated',
      'anahix:referral:updated',
    ]
    for (const name of events) window.addEventListener(name, load)
    const timer = window.setInterval(() => {
      if (!document.hidden) void load()
    }, 30000)
    void load()
    return () => {
      revision++
      window.clearInterval(timer)
      for (const name of events) window.removeEventListener(name, load)
    }
  }, [id])
  const data = id && id === current?.id ? current : undefined
  return {
    ready: !!data,
    loyaltyStatus: data?.loyalty ?? 'disabled',
    referralStatus: data?.referral ?? 'disabled',
    referralStats: data?.stats,
  }
}
