import { createPortal } from 'react-dom'
import { useDialogFocus } from '../../lib/useDialogFocus'
export function WalletTopupModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean
  onClose: () => void
}) {
  const ref = useDialogFocus(isOpen)
  if (!isOpen) return null
  return createPortal(
    <div
      className="fixed inset-0 z-[2147483647] grid place-items-center bg-background/80 p-4"
      dir="rtl"
    >
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="topup-title"
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.stopPropagation()
            onClose()
          }
        }}
        className="bg-card rounded-overlay border shadow-overlay p-6 max-w-sm text-foreground space-y-4"
      >
        <h2 id="topup-title" className="font-bold">
          شارژ مستقیم در دسترس نیست
        </h2>
        <p className="text-sm leading-7">
          برای خرید، یکی از روش‌های پرداخت در دسترس سبد خرید را انتخاب کنید. برای
          واریز به کیف پول با پشتیبانی تماس بگیرید.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="bg-primary text-primary-foreground rounded-control py-2 px-4"
        >
          متوجه شدم
        </button>
      </div>
    </div>,
    document.body,
  )
}
