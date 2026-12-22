import type { Product, ProductPlan } from '../types'

type Inventory = Pick<
  Product,
  'in_stock' | 'stock_mode' | 'is_out_of_stock' | 'available_stock'
>
export function unavailable(item: Inventory) {
  return (
    !item.in_stock ||
    item.stock_mode === 'out_of_stock' ||
    !!item.is_out_of_stock ||
    (item.stock_mode !== 'always_in_stock' &&
      item.available_stock !== undefined &&
      item.available_stock <= 0)
  )
}
type Price = Pick<Product, 'price_toman' | 'original_price_toman'>
type Offer = Price &
  Pick<
    Product,
    | 'is_flash_sale'
    | 'flash_sale_end_at'
    | 'flash_sale_price_toman'
    | 'flash_sale_stock'
    | 'flash_sale_sold'
  >
export function offer(
  item: Offer,
  plan?: Pick<ProductPlan, 'price_toman' | 'original_price_toman'> | null,
  now = Date.now(),
) {
  const sale = item.flash_sale_price_toman ?? 0
  const isFlashSaleActive = Boolean(
    !plan &&
      item.is_flash_sale &&
      sale > 0 &&
      sale < item.price_toman &&
      (!item.flash_sale_end_at || Date.parse(item.flash_sale_end_at) > now) &&
      (!item.flash_sale_stock ||
        (item.flash_sale_sold ?? 0) < item.flash_sale_stock),
  )
  const effectivePrice =
    plan?.price_toman ?? (isFlashSaleActive ? sale : item.price_toman)
  const before = plan
    ? plan.original_price_toman
    : isFlashSaleActive
      ? item.price_toman
      : item.original_price_toman
  const originalPrice = before && before > effectivePrice ? before : undefined
  const discountPercent = originalPrice
    ? Math.round((100 * (originalPrice - effectivePrice)) / originalPrice)
    : 0
  return { effectivePrice, originalPrice, discountPercent, isFlashSaleActive }
}

export function catalogOffer(product: Product) {
  const plans = product.plans ?? []
  return offer(product, plans.find((plan) => plan.is_default) ?? plans[0])
}

export function catalogPrice(p: Product) {
  return catalogOffer(p).effectivePrice
}
export function isBestSeller(p: Product) {
  return Boolean(p.is_best_seller || (p.sales_count ?? 0) > 0)
}

export function stockLabel(
  item: Inventory &
    Pick<Product, 'stock_display_mode' | 'delivery_method_text'>,
) {
  if (unavailable(item)) return ''
  switch (item.stock_display_mode) {
    case 'show_exact':
      if (item.stock_mode === 'always_in_stock') return 'موجود'
      return item.available_stock && item.available_stock > 0
        ? `${item.available_stock.toLocaleString('fa-IR')} عدد موجود`
        : 'موجود'
    case 'show_status_only':
      return 'موجود'
    case 'custom_text':
      return item.delivery_method_text?.trim() || ''
    default:
      return ''
  }
}
