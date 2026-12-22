import type { DeliveryMode, Product, ProductPlan } from '../types'
import { toPersianDigits } from '../utils/formatters'

export const methods = {
  account: 'اکانت آماده',
  email: 'تحویل روی ایمیل شخصی',
  upgrade: 'ارتقای حساب شخصی',
  family: 'دعوت به خانواده',
  activation: 'لینک تبدیل حساب',
  link: 'لینک فعال‌سازی',
  license: 'کد لایسنس',
  telegram: 'خدمات تلگرام',
  download: 'دانلود فایل',
  direct: 'اعمال مستقیم',
  unknown: 'روش اعلام نشده',
}
export type Method = keyof typeof methods
type Facts = Partial<
  Pick<
    Product,
    | 'required_customer_input'
    | 'delivery_mode'
    | 'category'
    | 'supplier_delivery_kind'
    | 'delivered_payload_type'
    | 'delivery_method_text'
  >
>
export function method(p: Facts): Method {
  const input = p.required_customer_input
  if (input === 'telegram_username') return 'telegram'
  if (input === 'account_creds' || p.delivery_mode === 'UPGRADE_EXISTING')
    return 'upgrade'
  const explicit = Object.entries(methods).find(
    ([, value]) => value === p.delivery_method_text?.trim(),
  )
  if (explicit) return explicit[0] as Method
  if (p.category === 'personal_upgrade') return 'upgrade'
  const kind = p.delivered_payload_type || p.supplier_delivery_kind
  if (
    kind === 'credentials_pair' ||
    kind === 'account' ||
    kind === 'mailbox' ||
    p.delivery_mode === 'INSTANT_ACCOUNT' ||
    p.category === 'ai_account'
  )
    return 'account'
  if (kind === 'files_or_downloads') return 'download'
  if (kind === 'license_code' || kind === 'code') return 'license'
  if (kind === 'direct_service') return 'direct'
  const label = p.delivery_method_text || ''
  if (/فمیلی|خانواد|family/i.test(label)) return 'family'
  if (/لینک (?:تبدیل|ارتقا)|تبدیل حساب/.test(label)) return 'activation'
  if (
    kind === 'activation_link' ||
    kind === 'link' ||
    p.delivery_mode === 'INSTANT_LINK' ||
    p.category === 'ai_link'
  )
    return 'link'
  return 'unknown'
}
export function modeFor(p: Facts): DeliveryMode {
  switch (method(p)) {
    case 'account':
      return 'INSTANT_ACCOUNT'
    case 'upgrade':
      return 'UPGRADE_EXISTING'
    case 'family':
    case 'activation':
    case 'link':
      return 'INSTANT_LINK'
    default:
      return 'UNSPECIFIED'
  }
}
export function timing(p: Product, plan?: ProductPlan | null) {
  if (plan?.delivery_type && plan.delivery_type !== p.delivery_type)
    return plan.delivery_type === 'instant'
      ? 'تحویل آنی'
      : plan.delivery_type === 'manual_timed'
        ? 'با هماهنگی اپراتور'
        : 'اعلام نشده'
  if (p.sla_display_text?.trim()) return p.sla_display_text
  if (p.delivery_type === 'instant') return 'تحویل آنی'
  if (p.sla_max_minutes && p.sla_max_minutes > 0)
    return `${toPersianDigits(p.sla_max_minutes)} دقیقه (حداکثر)`
  return p.delivery_type === 'manual_timed'
    ? 'با هماهنگی اپراتور'
    : 'اعلام نشده'
}
export function requirements(p: Product) {
  if (p.required_customer_input === undefined && method(p) === 'upgrade')
    return 'پیش از پرداخت، مشخصات حساب موردنظر را بررسی کنید.'
  switch (p.required_customer_input) {
    case 'telegram_username':
      return 'شناسهٔ تلگرام بدون رمز عبور'
    case 'account_creds':
      return 'ایمیل و رمز حساب سرویس'
    case 'wordpress_admin':
      return 'اطلاعات مدیریت وردپرس'
    case 'custom_links':
      return 'لینک فایل‌های درخواستی'
    case 'none':
      return 'اطلاعات اضافه‌ای لازم نیست'
    default:
      return method(p) === 'activation'
        ? 'پس از خرید، لینک را با حساب موردنظر باز کنید.'
        : method(p) === 'family'
          ? 'برای پذیرش دعوت به حساب خود وارد شوید.'
          : 'اطلاعات لازم اعلام نشده است'
  }
}

export function deliveryLabel(product: Facts) {
  const key = method(product)
  return (
    product.delivery_method_text?.trim() ||
    (key === 'unknown' ? '' : methods[key])
  )
}
