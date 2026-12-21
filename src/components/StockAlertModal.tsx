import { Bell, CheckCircle2, Loader2, Smartphone } from 'lucide-react'
import type React from 'react'
import { useEffect, useId, useState } from 'react'
import { createPortal } from 'react-dom'
import { useDialogFocus } from '../lib/useDialogFocus'
import { apiService } from '../services/api'
import type { Product } from '../types'
import { ModalCloseButton } from './vibefarsi/ModalCloseButton'
import { useNotification } from './vibefarsi/NotificationContext'

interface StockAlertModalProps {
  isOpen: boolean
  onClose: () => void
  product: Product
  planTitle?: string
}

export const StockAlertModal: React.FC<StockAlertModalProps> = ({
  isOpen,
  onClose,
  product,
  planTitle,
}) => {
  const { success: notifySuccess, error: notifyError } = useNotification()
  const [mobile, setMobile] = useState('')
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const id = useId()
  const ref = useDialogFocus(isOpen)
  useEffect(() => {
    if (!isOpen) {
      setSubmitted(false)
      return
    }
    function close(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', close)
    return () => document.removeEventListener('keydown', close)
  }, [isOpen, onClose])
  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^09[0-9]{9}$/.test(mobile.trim())) {
      notifyError('خطا', 'شماره موبایل ۱۱ رقمی با ۰۹ شروع می‌شود.')
      return
    }

    setSubmitting(true)
    try {
      await apiService.createStockAlert({
        product_id: String(product.id),
        mobile: mobile.trim() || undefined,
        email: email.trim() || undefined,
      })
      setSubmitted(true)
      notifySuccess(
        'درخواست ثبت شد',
        'شمارهٔ شما برای اطلاع‌رسانی موجودی ثبت شد.',
      )
      setMobile('')
      setEmail('')
    } catch (err: any) {
      notifyError('خطا در ثبت درخواست', err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-background/85 backdrop-blur-md animate-in fade-in duration-200">
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="اطلاع از موجودی"
        dir="rtl"
        className="w-full max-w-md max-h-[92dvh] overflow-y-auto bg-card rounded-surface border border-border/80 shadow-surface p-5 sm:p-6 space-y-4 text-right animate-in zoom-in-95 duration-200 text-foreground"
      >
        <div className="flex items-center justify-between border-b border-border/60 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-control bg-brand/10 text-brand flex items-center justify-center font-bold">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-foreground">
                موجود شد به من اطلاع بده
              </h4>
              <p className="text-[11px] text-muted-foreground break-words">
                {product.title_fa} {planTitle ? `(${planTitle})` : ''}
              </p>
            </div>
          </div>
          <ModalCloseButton onClick={onClose} size="sm" />
        </div>

        {submitted ? (
          <div className="py-8 text-center space-y-2 animate-in zoom-in-95">
            <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-sm text-foreground">
              درخواست شما ثبت شد!
            </h4>
            <p className="text-xs text-muted-foreground">
              درخواست برای کل محصول ثبت شد.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <p className="text-muted-foreground leading-relaxed">
              برای دریافت پیامک موجودی محصول، شمارهٔ خود را وارد کنید. این
              درخواست برای کل محصول است و به پلن خاصی محدود نیست.
            </p>

            <div className="space-y-1.5">
              <label htmlFor={id} className="font-bold text-foreground block">
                شماره موبایل برای پیامک <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  id={id}
                  autoComplete="tel"
                  type="tel"
                  required
                  dir="ltr"
                  value={mobile}
                  onChange={(e) =>
                    setMobile(
                      e.target.value
                        .replace(/[۰-۹]/g, (d) =>
                          String(d.charCodeAt(0) - 1776),
                        )
                        .replace(/[٠-٩]/g, (d) =>
                          String(d.charCodeAt(0) - 1632),
                        ),
                    )
                  }
                  placeholder="09123456789"
                  className="w-full h-10 px-3 pl-9 rounded-field border border-border/60 bg-muted/20 text-foreground font-mono font-latin outline-none focus:border-brand"
                />
                <Smartphone className="w-4 h-4 text-muted-foreground absolute left-3 top-3 pointer-events-none" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor={`${id}-email`}
                className="font-bold text-foreground block"
              >
                آدرس ایمیل (اختیاری):
              </label>
              <input
                id={`${id}-email`}
                type="email"
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-10 px-3 rounded-field border border-border/60 bg-muted/20 text-foreground font-mono font-latin outline-none focus:border-brand"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/60">
              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 justify-center rounded-control bg-primary hover:bg-primary-hover text-primary-foreground font-black text-xs shadow-control flex items-center gap-1.5 cursor-pointer duration-motion active:scale-[0.98] disabled:opacity-50"
              >
                {submitting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Bell className="w-3.5 h-3.5" />
                )}
                <span>ثبت اطلاع‌رسانی موجودی</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body,
  )
}
