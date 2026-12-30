import type { BotCatalogProduct } from '../../types'
import { formatToman } from '../../utils/formatters'

export function usesCredits(key: string, currency?: string) {
  return (
    key.toLowerCase() === 'pixverify' || currency?.toUpperCase() === 'CREDITS'
  )
}

export function isCreditItem(product: BotCatalogProduct) {
  return (
    usesCredits(product.provider_key, product.currency) ||
    product.price_credits != null
  )
}

export function canImport(product: BotCatalogProduct) {
  return (
    product.provider_key !== 'nexora' &&
    product.required_input !== 'manual_operator' &&
    !isCreditItem(product) &&
    Number.isFinite(product.price_usd) &&
    product.price_usd > 0
  )
}

export function creditPrice(amount?: number) {
  return amount == null
    ? 'اعتباری'
    : `${amount.toLocaleString('fa-IR', { maximumFractionDigits: 8 })} اعتبار`
}

export function CatalogPrice({
  product,
  rate,
  grouped,
}: {
  product: BotCatalogProduct
  rate: number
  grouped?: boolean
}) {
  if (isCreditItem(product))
    return <strong>{creditPrice(product.price_credits)}</strong>
  if (!canImport(product))
    return (
      <span>
        {product.price_usd > 0
          ? product.price_usd + ' USD · بررسی دستی'
          : 'قیمت نامشخص'}
      </span>
    )
  return (
    <>
      <div className="font-bold text-xs text-foreground">
        {grouped ? 'از ' : ''}
        {rate > 0
          ? formatToman(Math.round(product.price_usd * rate)) + ' تومان'
          : 'نرخ تبدیل در دسترس نیست'}
      </div>
      <div
        dir="ltr"
        className="font-mono text-[11px] text-muted-foreground mt-0.5"
      >
        {product.price_usd.toFixed(2)} USD
      </div>
    </>
  )
}
