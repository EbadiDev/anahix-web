import { useSyncExternalStore } from 'react'
import type { ThemeSettings } from '../types'

const brand: Partial<ThemeSettings> = {}
const listeners = new Set<() => void>()
export function updateBrand(settings: Partial<ThemeSettings>) {
  for (const key of [
    'site_name_fa',
    'site_name_en',
    'support_telegram',
  ] as const) {
    if (key in settings) brand[key] = settings[key]
  }
  for (const fn of listeners) fn()
}
export function getSiteBrandName(fallback = 'فروشگاه') {
  return brand.site_name_fa?.trim() || brand.site_name_en?.trim() || fallback
}
export function supportUrl(raw?: string) {
  const handle = raw
    ?.trim()
    .replace(/^(?:https?:\/\/)?(?:www\.)?t\.me\//i, '')
    .replace(/^@/, '')
    .replace(/\/$/, '')
  return handle && /^[a-z0-9_]{4,32}$/i.test(handle)
    ? `https://t.me/${handle}`
    : '/profile?tab=support'
}
function subscribe(fn: () => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}
const snapshot = () => supportUrl(brand.support_telegram)
export const useSupportLink = () =>
  useSyncExternalStore(subscribe, snapshot, snapshot)
/**
 * Normalizes media and asset URLs:
 * - fixes accidental `.oads/` or missing leading slash `uploads/`
 * - strips accidental trailing slashes on image files (e.g. `.jpg/` -> `.jpg`)
 * - ensures clean absolute paths for local server assets
 */
export function cleanMediaUrl(raw?: string): string {
  if (!raw) return ''
  let url = raw.trim()
  if (url.startsWith('.oads/')) {
    url = `/uploads/${url.slice(6)}`
  } else if (url.startsWith('oads/')) {
    url = `/uploads/${url.slice(5)}`
  } else if (url.startsWith('uploads/')) {
    url = `/${url}`
  }
  // Strip trailing slashes after file extensions like .jpg/ .png/
  url = url.replace(/\.(png|jpe?g|webp|svg|gif|ico)\/+$/i, '.$1')
  if (url.length > 1 && url.endsWith('/')) {
    url = url.slice(0, -1)
  }
  // Ensure leading slash for relative assets
  if (
    !url.startsWith('http://') &&
    !url.startsWith('https://') &&
    !url.startsWith('data:') &&
    !url.startsWith('/')
  ) {
    url = `/${url}`
  }
  return url
}
