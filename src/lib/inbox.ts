import type { SystemAnnouncement } from '../types'
export const readEvent = 'anahix:notifications:read'
export function expired(a: SystemAnnouncement) {
  return !!a.expires_at && Date.parse(a.expires_at) <= Date.now()
}
export function published(a: SystemAnnouncement) {
  return a.is_active && !expired(a)
}
export function localExpiry(date?: string) {
  if (!date) return ''
  const d = new Date(date)
  if (!Number.isFinite(d.getTime())) return ''
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16)
}
export function inInbox(a: SystemAnnouncement) {
  return (
    a &&
    a.is_active !== false &&
    (!a.display_type ||
      a.display_type === 'bell_only' ||
      a.display_type === 'bell_and_popup') &&
    (!a.expires_at || Date.parse(a.expires_at) > Date.now())
  )
}
export function seenIds(): Set<string> {
  try {
    return new Set(
      JSON.parse(localStorage.getItem('anahix_seen_announcements') || '[]'),
    )
  } catch {
    return new Set()
  }
}
export function changeSeen(ids: string[], seen = true) {
  const set = seenIds()
  for (const id of ids)
    if (seen) set.add(String(id))
    else set.delete(String(id))
  localStorage.setItem('anahix_seen_announcements', JSON.stringify([...set]))
  return set
}
