import { useSyncExternalStore } from 'react'
import { THEME_STORAGE_KEY } from '../constants/theme'

const read = () =>
  document.documentElement.classList.contains('dark') ? 'dark' : 'light'
function subscribe(update: () => void) {
  const observer = new MutationObserver(update)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  })
  return () => observer.disconnect()
}
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, read, () => 'dark' as const)
  function toggleTheme() {
    const dark = document.documentElement.classList.toggle('dark')
    try {
      localStorage.setItem(THEME_STORAGE_KEY, dark ? 'dark' : 'light')
    } catch {}
  }
  return { theme, toggleTheme }
}
