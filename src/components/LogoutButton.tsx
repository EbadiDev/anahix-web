import { LogOut } from 'lucide-react'
import { useState } from 'react'
import { ConfirmModal } from './vibefarsi/ConfirmModal'
export function useLogout({ onLogout }: { onLogout: () => void }) {
  const [open, setOpen] = useState(false)
  return {
    button: (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full min-h-11 inline-flex items-center justify-center gap-2 rounded-control text-xs font-bold text-destructive border border-destructive/20 hover:bg-destructive/10 transition-colors"
      >
        <LogOut className="size-4" />
        خروج از حساب
      </button>
    ),
    dialog: (
      <ConfirmModal
        isOpen={open}
        onClose={() => setOpen(false)}
        onConfirm={() => {
          setOpen(false)
          onLogout()
        }}
        title="از حساب خارج می‌شوید؟"
        description="برای دسترسی دوباره به سفارش‌ها و پیام‌ها در این مرورگر باید وارد شوید."
        icon={<LogOut className="size-5" />}
        confirmText="بله، خارج می‌شوم"
      />
    ),
  }
}
