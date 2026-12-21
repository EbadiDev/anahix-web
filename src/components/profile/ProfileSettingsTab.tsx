import { Bell, LogOut, MessagesSquare, Moon, Shield } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ThemeToggle } from '../ThemeToggle'
export function ProfileSettingsTab({ onLogout }: { onLogout: () => void }) {
  return (
    <div className="space-y-4">
      <div className="rounded-surface bg-card border border-border shadow-surface divide-y divide-border">
        <div className="flex items-center gap-3 p-4 text-sm">
          <Moon className="size-4" />
          ظاهر فروشگاه
          <div className="ms-auto">
            <ThemeToggle />
          </div>
        </div>
        {[
          {
            id: 'notifications',
            label: 'اعلان‌های حساب',
            detail: 'پیام‌های جدید را بخوانید و به‌عنوان خوانده‌شده علامت بزنید.',
            icon: Bell,
          },
          {
            id: 'support',
            label: 'اعلان پاسخ پشتیبانی',
            detail: 'تنظیمات هر گفت‌وگو را داخل همان تیکت تغییر دهید.',
            icon: MessagesSquare,
          },
          {
            id: 'security',
            label: 'امنیت و ورود',
            detail: 'رمز عبور و نشست فعلی را بررسی کنید.',
            icon: Shield,
          },
        ].map(({ id, label, detail, icon: Icon }) => (
          <Link
            key={id}
            to={`/profile?tab=${id}`}
            className="flex items-start gap-3 p-4 hover:bg-muted/50"
          >
            <Icon className="size-4 mt-1 shrink-0" />
            <div>
              <strong className="text-sm">{label}</strong>
              <p className="mt-1 text-xs text-muted-foreground leading-6">
                {detail}
              </p>
            </div>
          </Link>
        ))}
      </div>
      <button
        type="button"
        className="inline-flex gap-2 items-center rounded-control border border-destructive/30 text-destructive h-11 px-4 text-xs"
        onClick={onLogout}
      >
        <LogOut className="size-4" />
        خروج از این حساب
      </button>
      <p className="text-xs text-muted-foreground">
        برای درخواست حذف حساب با{' '}
        <Link className="underline" to="/profile?tab=support">
          پشتیبانی
        </Link>{' '}
        تماس بگیرید.
      </p>
    </div>
  )
}
