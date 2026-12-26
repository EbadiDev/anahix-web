import { Camera, CheckCircle2, Crown, Loader2 } from 'lucide-react'
import type React from 'react'
import { useState } from 'react'
import { useImageSource } from '../../hooks/useImageSource'
import { apiService } from '../../services/api'
import type { CustomerProfile } from '../../types'
import { formatDisplayPhone } from '../../utils/formatters'
import { useNotification } from '../vibefarsi/NotificationContext'

interface SidebarProfileAvatarProps {
  customer: CustomerProfile
  onProfileUpdated: (updated: CustomerProfile) => void
  onNavigateToPersonal: () => void
}

export const SidebarProfileAvatar: React.FC<SidebarProfileAvatarProps> = ({
  customer,
  onProfileUpdated,
  onNavigateToPersonal,
}) => {
  const { success, error } = useNotification()

  const avatar = useImageSource(customer?.avatar_url)
  const [uploading, setUploading] = useState(false)

  // Verification status logic: considers phone, email & auth provider
  const isSyntheticPhone = Boolean(
    customer.phone && /^098[0-9a-f]{8}$/i.test(customer.phone),
  )
  const hasRealPhone = Boolean(customer.phone && !isSyntheticPhone)
  const hasEmail = Boolean(customer.email?.includes('@'))

  const isEmailVerified = Boolean(
    customer.email_verified ||
      customer.auth_provider === 'google' ||
      customer.auth_provider === 'github',
  )
  const isPhoneVerified = Boolean(
    hasRealPhone &&
      (customer.phone_verified || customer.auth_provider === 'phone'),
  )

  const verified = hasRealPhone
    ? isPhoneVerified && (!hasEmail || isEmailVerified)
    : hasEmail && isEmailVerified

  const isAdmin = Boolean(customer.is_admin)

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      const mediaResp = await apiService.uploadMedia(file)
      const updated = await apiService.updateCustomerProfile({
        avatar_url: mediaResp.file_url,
      })
      onProfileUpdated(updated)
      success(
        'تصویر پروفایل به‌روزرسانی شد',
        'آواتار حساب کاربری شما با موفقیت تغییر یافت.',
      )
    } catch (err: any) {
      error(
        'خطا در آپلود آواتار',
        err.message || 'بارگذاری تصویر با خطا مواجه شد.',
      )
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="flex items-center gap-3 min-w-0">
      <label className="relative grid size-12 place-items-center rounded-2xl bg-secondary border border-border shrink-0 cursor-pointer focus-within:ring-2 focus-within:ring-ring">
        {avatar ? (
          <img
            {...avatar}
            alt=""
            className="size-full rounded-2xl object-cover"
          />
        ) : (
          <span className="text-lg font-bold">
            {customer.full_name?.charAt(0) || customer.email?.charAt(0) || 'ک'}
          </span>
        )}
        <span className="absolute -bottom-1 -end-1 p-1 bg-primary text-primary-foreground rounded-full">
          {uploading ? (
            <Loader2 className="size-3 animate-spin" />
          ) : (
            <Camera className="size-3" />
          )}
        </span>
        <input
          className="sr-only"
          type="file"
          accept="image/*"
          aria-label="تغییر تصویر حساب"
          disabled={uploading}
          onChange={handleAvatarChange}
        />
      </label>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <strong className="text-sm truncate">
            {customer.full_name || 'حساب من'}
          </strong>
          {verified && (
            <CheckCircle2
              aria-label="تأیید شده"
              className="size-4 text-emerald-700 dark:text-emerald-400"
            />
          )}
          {isAdmin && <Crown aria-label="مدیر" className="size-4 text-brand" />}
        </div>
        <bdi
          dir="ltr"
          className="block truncate text-xs text-muted-foreground text-start rtl:text-end font-latin mt-1"
        >
          {formatDisplayPhone(customer.phone, customer.email)}
        </bdi>
        {!verified && (
          <button
            type="button"
            onClick={onNavigateToPersonal}
            className="text-xs underline underline-offset-4 mt-1.5"
          >
            تکمیل اطلاعات
          </button>
        )}
      </div>
    </div>
  )
}
