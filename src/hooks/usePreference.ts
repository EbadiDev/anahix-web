import { useSyncExternalStore } from 'react'

const changed = 'anahix:preferences'
function listen(fn: () => void) {
  window.addEventListener(changed, fn)
  window.addEventListener('storage', fn)
  return () => {
    window.removeEventListener(changed, fn)
    window.removeEventListener('storage', fn)
  }
}
const memory = new Map<string, string>()
export function usePreference(name: string, fallback = '') {
  const key = `anahix:ui:${name}`
  const value = useSyncExternalStore(
    listen,
    () => {
      try {
        return memory.get(key) ?? localStorage.getItem(key) ?? fallback
      } catch {
        return memory.get(key) ?? fallback
      }
    },
    () => fallback,
  )
  function set(value: string) {
    try {
      localStorage.setItem(key, value)
      memory.delete(key)
    } catch {
      memory.set(key, value)
    }
    window.dispatchEvent(new Event(changed))
  }
  return [value, set] as const
}
