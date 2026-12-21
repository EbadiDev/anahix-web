import { useEffect, useRef } from 'react'

export function useDialogFocus(open: boolean) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (!open || !dialog) return
    const previous = document.activeElement
    const focusable = () =>
      Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not(:disabled),a[href],input:not(:disabled),textarea:not(:disabled),select:not(:disabled),[tabindex="0"]',
        ),
      ).filter((el) => el.tabIndex >= 0 && el.getClientRects().length > 0)
    if (!dialog.contains(previous)) dialog.focus({ preventScroll: true })
    function cycle(event: KeyboardEvent) {
      if (event.key !== 'Tab') return
      const elements = focusable()
      const first = elements.at(0),
        last = elements.at(-1)
      if (!first || !last) {
        event.preventDefault()
        return
      }
      const current = document.activeElement
      if (current === dialog || current === (event.shiftKey ? first : last)) {
        event.preventDefault()
        ;(event.shiftKey ? last : first).focus()
      }
    }
    dialog.addEventListener('keydown', cycle)
    return () => {
      dialog.removeEventListener('keydown', cycle)
      if (previous instanceof HTMLElement && previous.isConnected)
        previous.focus({ preventScroll: true })
    }
  }, [open])
  return ref
}
