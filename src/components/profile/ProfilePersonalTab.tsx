import { Loader2, Mail, Save, Smartphone, User } from 'lucide-react'
import type React from 'react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useImageSource } from '../../hooks/useImageSource'
import { apiService } from '../../services/api'
import type { CustomerProfile } from '../../types'
import { formatDisplayPhone, toEnDigits } from '../../utils/formatters'
import { validateIranianMobile } from '../../utils/validators'
import { Alert } from '../vibefarsi/Alert'
import { useNotification } from '../vibefarsi/NotificationContext'

interface ProfilePersonalTabProps {
  customer: CustomerProfile
  onProfileUpdated: (updated: CustomerProfile) => void
}

export const ProfilePersonalTab: React.FC<ProfilePersonalTabProps> = ({
  customer,
  onProfileUpdated,
}) => {
  const { success, error } = useNotification()

  const avatar = useImageSource(customer?.avatar_url)
  const [firstName, setFirstName] = useState(() => {
    if (customer.first_name) return customer.first_name
    if (customer.full_name) {
      const parts = customer.full_name.trim().split(/\s+/)
      return parts[0] || ''
    }
    return ''
  })
  const [lastName, setLastName] = useState(() => {
    if (customer.last_name) return customer.last_name
    if (customer.full_name) {
      const parts = customer.full_name.trim().split(/\s+/)
      return parts.slice(1).join(' ')
    }
    return ''
  })

  const [saving, setSaving] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setErrorMsg('')
    setSuccessMsg('')

    try {
      const combined = `${firstName.trim()} ${lastName.trim()}`.trim()
      const updated = await apiService.updateCustomerProfile({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        full_name: combined,
      })
      onProfileUpdated(updated)
      setSuccessMsg('اطلاعات حساب کاربری با موفقیت به‌روزرسانی شد.')
      success('ویرایش موفق', 'مشخصات حساب شما با موفقیت در دیتابیس ثبت گردید.')
      setTimeout(() => setSuccessMsg(''), 4000)
    } catch (err: any) {
      const msg = err.message || 'خطا در ذخیره تغییرات'
      setErrorMsg(msg)
      error('خطا در ذخیره', msg)
    } finally {
      setSaving(false)
    }
  }

  const isRealPhone = Boolean(
    customer.phone && !/^098[0-9a-f]{8}$/i.test(customer.phone),
  )
  const fullDisplayPhone = isRealPhone
    ? formatDisplayPhone(customer.phone)
    : 'شماره همراه ثبت‌نشده است'

  return (
    <div className="space-y-4">
      <div className="rounded-surface border border-border/80 bg-card p-4 sm:p-5 shadow-surface">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-border/60 gap-4">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-foreground flex items-center gap-2">
              <User className="w-4 h-4 text-brand" />
              <span>اطلاعات هویتی و پروفایل فردی</span>
            </h3>
            <p className="text-xs text-muted-foreground">
              نام و نام خانوادگی را ویرایش و وضعیت اطلاعات تماس را بررسی کنید.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-control bg-secondary text-secondary-foreground border border-border/60 flex items-center justify-center font-bold text-base shadow-control overflow-hidden">
              {avatar ? (
                <img
                  {...avatar}
                  alt={customer.full_name || 'کاربر'}
                  className="w-full h-full object-cover rounded-control"
                />
              ) : firstName ? (
                firstName.slice(0, 1)
              ) : customer.full_name ? (
                customer.full_name.slice(0, 1)
              ) : (
                customer.phone?.slice(-2) || customer.email?.charAt(0) || 'ک'
              )}
            </div>
          </div>
        </div>

        {successMsg && (
          <div className="mt-4">
            <Alert variant="success" onClose={() => setSuccessMsg('')}>
              {successMsg}
            </Alert>
          </div>
        )}

        {errorMsg && (
          <div className="mt-4">
            <Alert variant="danger" onClose={() => setErrorMsg('')}>
              {errorMsg}
            </Alert>
          </div>
        )}

        <form onSubmit={handleSave} className="mt-5 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* First Name */}
            <div className="space-y-1.5 text-right">
              <label
                htmlFor="personal-firstname"
                className="block text-xs font-bold text-foreground"
              >
                نام
              </label>
              <input
                id="personal-firstname"
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="مثال: علی"
                className="w-full h-10 px-3.5 rounded-field bg-muted/20 border border-border/60 text-foreground text-xs outline-none focus:border-brand transition-colors"
                required
              />
            </div>

            {/* Last Name */}
            <div className="space-y-1.5 text-right">
              <label
                htmlFor="personal-lastname"
                className="block text-xs font-bold text-foreground"
              >
                نام خانوادگی
              </label>
              <input
                id="personal-lastname"
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="مثال: محمدی"
                className="w-full h-10 px-3.5 rounded-field bg-muted/20 border border-border/60 text-foreground text-xs outline-none focus:border-brand transition-colors"
                required
              />
            </div>

            {[
              {
                label: 'ایمیل',
                value: customer.email,
                verified: customer.email_verified,
                icon: Mail,
              },
              {
                label: 'شماره همراه',
                value: isRealPhone ? fullDisplayPhone : '',
                verified: customer.phone_verified,
                icon: Smartphone,
              },
            ].map(({ label, value, verified, icon: Icon }) => (
              <div
                key={label}
                className="min-w-0 p-4 bg-muted/20 rounded-control border space-y-2"
              >
                <div className="flex items-center gap-2 text-xs">
                  <Icon className="size-4" />
                  {label}
                  <span className="ms-auto text-muted-foreground">
                    {!value
                      ? 'ثبت نشده'
                      : verified
                        ? 'تأیید شده'
                        : 'تأیید نشده'}
                  </span>
                </div>
                <p dir="ltr" className="text-start text-sm">
                  {value || '—'}
                </p>
              </div>
            ))}
            <p className="md:col-span-2 text-xs leading-6 text-muted-foreground">
              برای تغییر یا تأیید ایمیل،{' '}
              <Link
                to="/profile?tab=support"
                className="underline text-foreground"
              >
                درخواست پشتیبانی ثبت کنید
              </Link>
              . رمز عبور و کد ورود را در تیکت ننویسید.
            </p>
          </div>
          {/* Submit button: Graphite style - White with black text */}
          <div className="pt-4 border-t border-border/60 flex items-center justify-end gap-3">
            <button
              type="submit"
              disabled={saving}
              className="h-10 px-6 rounded-control bg-primary hover:bg-primary-hover text-primary-foreground font-black text-xs duration-motion ease-motion active:scale-[0.98] shadow-control flex items-center gap-2 cursor-pointer"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>در حال ذخیره...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>ذخیره تغییرات پروفایل</span>
                </>
              )}
            </button>
          </div>
        </form>
        <ProfilePhone
          key={customer.phone}
          customer={customer}
          onProfileUpdated={onProfileUpdated}
        />
      </div>
    </div>
  )
}

function ProfilePhone({ customer, onProfileUpdated }: ProfilePersonalTabProps) {
  const [phone, setPhone] = useState(customer.phone || '')
  const [code, setCode] = useState('')
  const [sent, setSent] = useState(false)
  const [cooldown, setCooldown] = useState(0)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const { success } = useNotification()
  const mobile = validateIranianMobile(phone)
  useEffect(() => {
    if (cooldown < 1) return
    const timer = setTimeout(() => setCooldown(cooldown - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  async function submit(verify: boolean) {
    if (busy) return
    if (!mobile.valid) {
      setMessage(mobile.error || 'شماره همراه معتبر نیست')
      return
    }
    setMessage('')
    setBusy(true)
    try {
      if (verify) {
        const updated = await apiService.verifyProfileOTP(
          mobile.normalized,
          code,
        )
        setSent(false)
        setCode('')
        onProfileUpdated(updated)
        success(
          'شماره همراه تأیید شد',
          'از این پس می‌توانید با این شماره وارد حساب خود شوید.',
        )
      } else {
        const response = await apiService.sendProfileOTP(mobile.normalized)
        setPhone(mobile.normalized)
        setSent(true)
        setCooldown(response.cooldown)
        setCode('')
      }
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'درخواست انجام نشد')
    } finally {
      setBusy(false)
    }
  }

  const inputClass =
    'w-full rounded-field border border-border bg-muted/20 text-sm h-10 px-3 focus:border-brand'
  return (
    <form
      className="mt-5 pt-4 border-t space-y-3 text-xs"
      onSubmit={(e) => {
        e.preventDefault()
        submit(sent)
      }}
    >
      <label htmlFor="profile-phone" className="font-bold block">
        {customer.phone
          ? 'تأیید یا تغییر شماره همراه'
          : 'افزودن شماره همراه (اختیاری)'}
      </label>
      <p className="text-muted-foreground">
        پس از تأیید، این شماره برای ورود به همین حساب استفاده می‌شود.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          id="profile-phone"
          type="tel"
          autoComplete="tel"
          required
          dir="ltr"
          placeholder="09123456789"
          className={inputClass}
          disabled={busy || sent}
          value={phone}
          onChange={(e) => {
            setPhone(e.target.value)
            setMessage('')
          }}
        />
        {sent && (
          <input
            aria-label="کد تأیید پیامکی"
            autoComplete="one-time-code"
            dir="ltr"
            className={inputClass}
            disabled={busy}
            placeholder="کد ۵ رقمی پیامک"
            inputMode="numeric"
            required
            pattern="[0-9]{5}"
            value={code}
            onChange={(e) =>
              setCode(
                toEnDigits(e.target.value)
                  .replace(/[^0-9]/g, '')
                  .slice(0, 5),
              )
            }
          />
        )}
      </div>
      {phone && !mobile.valid && (
        <p className="text-destructive">{mobile.error}</p>
      )}
      {message && <Alert variant="danger">{message}</Alert>}
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          className="h-10 px-5 rounded-control bg-primary text-primary-foreground font-bold disabled:opacity-50"
          disabled={
            busy ||
            !mobile.valid ||
            (!sent &&
              (cooldown > 0 ||
                (customer.phone_verified &&
                  mobile.normalized === customer.phone)))
          }
        >
          {busy
            ? 'در حال انجام…'
            : sent
              ? 'تأیید و ثبت شماره'
              : cooldown
                ? `ارسال مجدد تا ${cooldown} ثانیه`
                : 'دریافت کد پیامکی'}
        </button>
        {sent && (
          <>
            <button
              type="button"
              disabled={busy || cooldown > 0}
              onClick={() => submit(false)}
            >
              {cooldown ? `ارسال مجدد تا ${cooldown} ثانیه` : 'ارسال مجدد'}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setSent(false)
                setMessage('')
                setCode('')
              }}
            >
              ویرایش شماره
            </button>
          </>
        )}
      </div>
    </form>
  )
}
