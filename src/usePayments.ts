import { useEffect, useSyncExternalStore } from 'react'
import { apiService } from './services/api'
import type { PaymentGateway } from './types'

let snapshot: PaymentGateway[] | undefined
let revision = 0
let pending: Promise<void> | undefined
const listeners = new Set<() => void>()
const publish = () => {
  for (const listener of listeners) listener()
}
export function refreshPayments() {
  if (!pending) {
    const current = revision
    pending = apiService
      .getPayments()
      .then((rows) => {
        if (current !== revision) return
        snapshot = rows.filter(
          (g) =>
            g.platform !== 'card_to_card' &&
            g.display_mode !== 'hidden' &&
            (g.enable || g.display_mode === 'disabled_visible'),
        )
        publish()
      })
      .finally(() => {
        pending = undefined
      })
  }
  return pending
}
function invalidate() {
  revision++
  const previous = pending
  snapshot = undefined
  publish()
  if (previous) void previous.then(refreshPayments)
  else void refreshPayments()
}
function onStorage(e: StorageEvent) {
  if (e.key === 'payments-revision') invalidate()
}
function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener('focus', refreshPayments)
  window.addEventListener('storage', onStorage)
  window.addEventListener('payments-changed', invalidate)
  return () => {
    listeners.delete(listener)
    if (!listeners.size) {
      window.removeEventListener('focus', refreshPayments)
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('payments-changed', invalidate)
    }
  }
}
const idle = () => () => {}
const get = () => snapshot
export function usePayments(active = true) {
  const gateways = useSyncExternalStore(active ? subscribe : idle, get)
  useEffect(() => {
    if (active) void refreshPayments()
  }, [active])
  return {
    gateways,
    walletEnabled: !!gateways?.some(
      (g) =>
        g.platform === 'balance' && g.enable && g.display_mode === 'active',
    ),
  }
}
