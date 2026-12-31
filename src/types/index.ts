export interface StorefrontOptions {
  related_ids?: string[] | null
  suppliers?: string[] | null
}
export type DeliveryMode =
  | 'UNSPECIFIED'
  | 'INSTANT_LINK'
  | 'INSTANT_ACCOUNT'
  | 'UPGRADE_EXISTING'

export interface ProductPlan {
  id: string
  title: string
  duration_days: number
  duration_text: string
  price_toman: number
  original_price_toman?: number
  base_cost_usd?: number
  badge?: string
  is_default: boolean
  delivery_type?: string
  delivery_strategy?:
    | 'third_party_instant'
    | 'manual_operator'
    | 'local_inventory'
  external_provider?: string
  external_product_id?: string | number
  external_product_id_str?: string
  features?: string[]
}

export interface ComparisonColumn {
  key: string
  title: string
  subtitle?: string
  badge?: string
  highlight: boolean
}

export interface ComparisonFeature {
  name: string
  category?: string
  values: Record<string, string>
}

export interface ProductComparison {
  columns: ComparisonColumn[]
  features: ComparisonFeature[]
}

export interface ActivationStep {
  step_number: number
  title: string
  description: string
  icon?: string
  tip?: string
  image_url?: string
}

export interface ProductFAQ {
  question: string
  answer: string
}

export interface ProductSEO {
  meta_title: string
  meta_description: string
  og_image_url?: string
}

export interface Product {
  custom_stock_text?: string
  show_sales_count?: boolean
  show_progress?: boolean
  id: string | number
  title_fa: string
  title_en: string
  slug?: string
  category: string
  delivery_mode: DeliveryMode
  delivery_type?: 'instant' | 'manual_timed'
  price_toman: number
  price_usd: number
  duration_days?: number
  is_shared?: boolean
  sla_minutes?: number
  sla_min_minutes?: number
  sla_max_minutes?: number
  sla_display_text?: string
  operating_hours?: string
  warranty_text?: string
  delivery_method_text?: string
  supplier_delivery_kind?: string
  supplier_warranty?: string
  supplier_tiers_json?: string
  supplier_stock?: number
  description_fa: string
  features?: string[]
  in_stock: boolean
  stock_count: number
  icon_name?: string
  image_url?: string
  icon_url?: string
  banner_url?: string
  gallery_json?: string
  is_flash_sale?: boolean
  flash_sale_price_toman?: number
  flash_sale_end_at?: string
  flash_sale_stock?: number
  flash_sale_sold?: number
  original_price_toman?: number
  discount_percent?: number
  is_best_seller?: boolean
  is_featured?: boolean
  rating_average?: number
  sales_count?: number
  storefront?: Pick<StorefrontOptions, 'related_ids'>
  badges_json?: string
  group_tag?: string
  group_title_fa?: string
  required_customer_input?: string
  delivered_payload_type?: string
  external_provider?: string
  external_product_id?: number
  external_product_id_str?: string
  parent_category_slug?: string
  category_slug?: string
  pre_purchase_notice?: string
  pre_purchase_notice_mode?: 'none' | 'inline' | 'modal_confirm' | 'both'
  pre_purchase_snooze_days?: number
  stock_display_mode?:
    | 'show_exact'
    | 'show_status_only'
    | 'hide'
    | 'custom_text'
  stock_mode?: 'auto' | 'always_in_stock' | 'manual' | 'out_of_stock'
  manual_stock?: number
  out_of_stock_text?: string
  is_out_of_stock?: boolean
  available_stock?: number
  plans?: ProductPlan[]
  comparison_table?: ProductComparison
  activation_guide?: ActivationStep[]
  faqs?: ProductFAQ[]
  seo?: ProductSEO
}

export interface ProductDetail extends Product {
  description: string
  instructions: string
  delivery_strategy?: string
  meta_title?: string
  meta_description?: string
  og_image_url?: string
  plans_json?: string
  comparison_json?: string
  guide_json?: string
  faq_json?: string
  features_json?: string
}

export interface AdminProduct {
  custom_stock_text?: string
  duration_days?: number
  is_shared?: boolean
  gallery_json?: string
  banner_url?: string
  id: string
  title: string
  title_fa: string
  slug: string
  description?: string
  category: string
  delivery_type: 'instant' | 'manual_timed'
  sla_min_minutes: number
  sla_max_minutes: number
  sla_display_text?: string
  operating_hours?: string
  warranty_text?: string
  delivery_method_text?: string
  base_cost_usd: number
  price_toman: number
  original_price_toman?: number
  discount_percent?: number
  is_active: boolean
  instructions?: string
  image_url?: string
  icon_url?: string
  is_flash_sale?: boolean
  flash_sale_price_toman?: number
  flash_sale_stock?: number
  flash_sale_sold?: number
  flash_sale_end_at?: string
  storefront?: StorefrontOptions
  badges_json?: string
  is_best_seller?: boolean
  is_featured?: boolean
  rating_average?: number
  sales_count?: number
  group_tag: string
  group_title_fa?: string
  delivery_strategy?: string
  external_provider?: string
  external_product_id?: number
  external_product_id_str?: string
  required_customer_input?: string
  delivered_payload_type?: string
  pre_purchase_notice?: string
  pre_purchase_notice_mode?: 'none' | 'inline' | 'modal_confirm' | 'both'
  pre_purchase_snooze_days?: number
  stock_display_mode?:
    | 'show_exact'
    | 'show_status_only'
    | 'hide'
    | 'custom_text'
  stock_mode?: 'auto' | 'always_in_stock' | 'manual' | 'out_of_stock'
  manual_stock?: number
  out_of_stock_text?: string
  parent_category_slug?: string
  category_slug?: string
  show_sales_count?: boolean
  show_progress?: boolean
  available_stock?: number
  meta_title?: string
  meta_description?: string
  og_image_url?: string
  plans_json?: string
  comparison_json?: string
  guide_json?: string
  faq_json?: string
  features_json?: string
  created_at?: string
  updated_at?: string
}

export interface PaymentGateway {
  id: number
  name: string
  name_fa?: string
  platform: string
  fee_percentage: number
  is_default: boolean
  enable?: boolean
  display_mode?: 'active' | 'disabled_visible' | 'hidden'
  icon_type: string
  icon_url?: string
  description?: string
  description_fa: string
  config?: string
}

export interface SystemAnnouncement {
  id: string
  title: string
  content: string
  image_url?: string
  target_pages: string
  display_type:
    | 'bell_only'
    | 'popup_first_load'
    | 'banner_top'
    | 'bell_and_popup'
  severity: 'info' | 'discount' | 'warning' | 'success'
  is_active: boolean
  dismiss_duration?: 'every_load' | '24h' | '7d' | '30d' | 'forever'
  expires_at?: string
  created_at: string
}

export interface UserFavorite {
  id: string
  customer_id: string
  target_type: 'product' | 'article' | 'guide'
  target_id: string
  title: string
  created_at: string
}

export type OrderStatus =
  | 'PENDING_PAYMENT'
  | 'PAID'
  | 'ALLOCATING_INVENTORY'
  | 'OPERATOR_QUEUE'
  | 'PROCESSING'
  | 'WAITING_CUSTOMER_2FA'
  | 'COMPLETED'
  | 'FAILED'
  | 'REFUNDED'

export interface Order {
  id: string | number
  order_no: string
  product_id: string | number
  product_title: string
  product_slug?: string
  delivery_mode: DeliveryMode
  amount_toman: number
  status: OrderStatus
  payment_platform: string
  customer_phone: string
  account_email?: string
  two_factor_code?: string
  two_factor_requested_at?: string
  sla_deadline?: string
  delivered_link?: string
  delivered_credentials?: {
    email: string
    password: string
    notes?: string
  }
  token?: string
  payment_url?: string
  two_factor_prompt?: string
  two_factor_status?: string
  delivered_items?: Array<{
    product_title: string
    product_slug?: string
    delivery_type: string
    payload: string
    instructions: string
  }>
  created_at: string
}

export interface ExchangeRateInfo {
  usd_irr: number
  last_updated: string
}

export interface VirtualNumberCatalogItem {
  service: string
  service_name_fa: string
  country: string
  country_name_fa: string
  country_flag: string
  base_cost: number
  price_toman: number
  original_price_toman: number
  available_stock: number
  success_rate_percent: number
  icon: string
}

export interface VirtualNumberService {
  slug: string
  name: string
  name_fa: string
  category: string
  total_qty: number
  min_price_usd: number
  min_price_toman: number
  icon: string
  is_popular: boolean
}

export interface VirtualNumberOperator {
  rate24?: number
  rate72?: number
  operator: string
  cost_usd: number
  price_toman: number
  count: number
  rate: number
}

export interface VirtualNumberCountry {
  country: string
  country_name_fa: string
  country_flag: string
  country_code?: string
  flag_url?: string
  total_stock: number
  best_rate: number
  cheapest_price_toman: number
  cheapest_price_usd: number
  default_operator: string
  operators: VirtualNumberOperator[]
}

export interface VirtualNumberOrder {
  id: string
  order_no: string
  phone: string
  country: string
  country_name_fa: string
  country_flag: string
  service: string
  service_name_fa: string
  price_toman: number
  status: 'PENDING' | 'RECEIVED' | 'FINISHED' | 'CANCELED' | 'TIMEOUT'
  sms_code: string
  sms_text: string
  expires_at: string
  seconds_remaining: number
  created_at: string
}

export interface VirtualNumberSettings {
  enabled: boolean
  api_key_masked: string
  has_api_key: boolean
  margin_percent: number
  usd_rate: number
  rub_rate: number
  default_operator: string
  rate_priority: 'manual' | 'swapwallet'
  live_usd_rate: number
  effective_usd_rate: number
  active_rate_source: string
  balance: number
  rating: number
  status_message: string
  is_mock: boolean
}

export interface AdminProfile {
  token: string
  username: string
  full_name: string
  role: string
}

export interface ProductGroupItem {
  id: string
  title: string
  title_fa: string
  slug: string
  price_toman: number
  delivery_type: string
  delivery_strategy: string
  external_provider: string
  external_product_id: number
  external_product_name: string
  is_active: boolean
}

export interface ProductGroup {
  group_tag: string
  group_title_fa: string
  delivery_strategy: 'manual_operator' | 'third_party_instant'
  linked_provider_product_id?: number
  linked_provider_name?: string
  products_count: number
  products: ProductGroupItem[]
}

export interface InstantDeliverySettings {
  enabled: boolean
  api_key_masked: string
  has_api_key: boolean
  balance_usdt: number
  balance_toman: number
  effective_usd_rate: number
  margin_percent: number
  rate_limit: number
  status_message: string
}

export interface ProviderCatalogItem {
  id: number
  name: string
  emoji: string
  description: string
  price_usdt: number
  price_toman: number
  stock: number
  available: boolean
  unlimited: boolean
  is_linked: boolean
  linked_products?: string[]
  delivery_kind?: string
  warranty?: string
  shop_stock?: number
  shop_price_usd?: number
  currency?: string
  can_buy_idr?: number
  can_buy_usd?: number
  tiers?: { min: number; price_usd: number; price_idr?: number }[]
}

export interface BotProviderSetting {
  id?: string
  key: string
  name_fa: string
  enabled: boolean
  has_api_key: boolean
  api_key_masked: string
  base_url: string
  proxy_url?: string
  margin_percent: number
  priority?: number
  balance_usd: number
  balance_idr?: number
  balance_toman: number
  status_message: string
  is_connected: boolean
  currency?: string
  docs_url?: string
  help_text?: string
  key_prefix?: string
  catalog_count?: number
  last_sync_at?: string
}

export interface PricingRule {
  id: string
  name: string
  scope_type: 'global' | 'source' | 'group' | 'product'
  scope_key: string
  margin_percent?: number
  fixed_markup_toman?: number
  min_price_toman?: number
  max_price_toman?: number
  rounding_step?: number
  priority: number
  enabled: boolean
  created_at: string
  updated_at: string
}

export interface SupplierProductRecord {
  id: string
  source_key: string
  external_id: string
  name: string
  description?: string
  delivery_kind?: string
  warranty?: string
  stock: number
  shop_stock: number
  can_buy_idr?: number
  can_buy_usd?: number
  cost_currency?: string
  price_credits?: number
  cost_amount?: number
  cost_usd: number
  price_toman: number
  shop_price_usd?: number
  is_active: boolean
  last_seen_at?: string
}

export interface BotCatalogProduct {
  price_credits?: number
  id: string
  numeric_id?: number
  name: string
  description?: string
  price_usd: number
  price_toman: number
  stock: number
  shop_stock?: number
  in_stock: boolean
  unlimited: boolean
  emoji?: string
  provider_key: string
  provider_name_fa: string
  required_input: string
  delivered_payload_type: string
  delivery_kind?: string
  warranty?: string
  currency?: string
  can_buy_idr?: number
  can_buy_usd?: number
  shop_price_usd?: number
  tiers?: { min: number; price_usd: number; price_idr?: number }[]
  is_linked: boolean
  linked_products?: string[]
}

export interface StoreCategory {
  id: string
  parent_id?: string
  title_fa: string
  title_en?: string
  slug: string
  description?: string
  icon_url?: string
  sort_order: number
  is_active: boolean
  children?: StoreCategory[]
}

export type TransactionType =
  | 'store_order'
  | 'virtual_number'
  | 'deposit'
  | 'refund'
export type TransactionStatus =
  | 'SUCCESS'
  | 'PENDING'
  | 'FAILED'
  | 'REFUNDED'
  | 'CANCELLED'

export interface TransactionRecord {
  id: string
  transaction_number: string
  order_id?: string
  order_type: TransactionType
  customer_phone: string
  customer_email: string
  amount_toman: number
  amount_usd: number
  payment_method?: string
  payment_platform?: string
  external_provider?: string
  payment_ref_id: string
  payment_authority: string
  status: TransactionStatus
  description: string
  metadata?: string
  created_at: string
  updated_at: string
}

export interface AdminActionLogRecord {
  id: string
  admin_id?: string
  admin_username: string
  action: string
  resource: string
  resource_id: string
  description: string
  details: string
  ip_address: string
  user_agent: string
  created_at: string
}

export interface PaginatedLogsResponse<T> {
  total: number
  items: T[]
}

export interface CustomerProfile {
  id: string
  phone: string
  mobile: string
  first_name?: string
  last_name?: string
  full_name?: string
  email?: string
  avatar_url?: string
  balance_toman: number
  balance: number
  referral_code?: string
  referral_balance_toman?: number
  tier?: string
  total_spent_toman?: number
  monthly_spent_toman?: number
  is_active: boolean
  is_admin?: boolean
  email_verified?: boolean
  phone_verified?: boolean
  auth_provider?: 'manual' | 'google' | 'github' | 'phone' | string

  // Corporate profile fields
  is_corporate?: boolean
  company_name?: string
  national_id?: string
  economic_code?: string
  registration_no?: string
  postal_code?: string
  company_address?: string
  company_phone?: string

  created_at: string
}

export interface SendOTPResponse {
  sent: boolean
  cooldown: number
  expires_in: number
  message: string
}

export interface VerifyOTPResponse {
  token: string
  is_new?: boolean
  customer: CustomerProfile
}

export interface ThemeSettings {
  default_theme?: string
  event_name: string
  event_active: boolean
  primary_color: string
  accent_color: string
  header_announcement: string
  event_effect: 'none' | 'snow' | 'confetti' | 'stars'
  event_icon?: string
  auth_google_enabled: boolean
  auth_github_enabled: boolean
  auth_password_enabled: boolean
  auth_email_enabled?: boolean
  auth_otp_required: boolean
  offers_badge_text?: string
  offers_title?: string
  offers_subtitle?: string
  site_name_fa?: string
  site_name_en?: string
  site_subtitle?: string
  site_favicon_url?: string
  site_logo_url?: string
  meta_title?: string
  meta_description?: string
  meta_keywords?: string
  og_image_url?: string
  support_phone?: string
  support_telegram?: string
  header_menu_json?: string
  footer_menu_json?: string
  footer_services_json?: string
  footer_badges_json?: string
  footer_description?: string

  trust_ticker_enabled?: boolean
  trust_ticker_json?: string
  scrolling_announcement_enabled?: boolean
  scrolling_announcement_text?: string
  scrolling_announcement_icon?: string
  scrolling_announcement_badge?: string
  hero_badge_text?: string
  hero_title?: string
  hero_typewriter_words?: string
  hero_description?: string
  hero_btn1_text?: string
  hero_btn1_link?: string
  hero_btn2_text?: string
  hero_btn2_link?: string
  zarinpal_merchant_id?: string
  google_client_id?: string
  github_client_id?: string
  fivesim_api_key?: string
}

export interface BannerItem {
  id: string
  title: string
  subtitle?: string
  badge_text?: string
  image_url: string
  link_url?: string
  position?: string
  bg_gradient?: string
  button_text?: string
  secondary_button_text?: string
  secondary_link_url?: string
  sort_order?: number
  is_active?: boolean
  created_at?: string
  updated_at?: string
}

export interface SMSTemplateItem {
  key: string
  title: string
  description: string
  template_id: string
  variables: string[]
  sample_text: string
  is_enabled: boolean
}

export interface SMSSettings {
  provider: string
  api_key_mask: string
  line_number: string
  template_id: string
  template_otp?: string
  template_2fa?: string
  template_order_complete?: string
  template_renewal?: string
  templates?: SMSTemplateItem[]
  enabled: boolean
  live_credit: number | null
  lines: string[]
}

// Cart & Ecommerce Types

export interface CartItem {
  product: Product
  quantity: number
  plan?: ProductPlan
}

export interface CouponValidation {
  valid: boolean
  code: string
  discount_type: string
  discount_value: number
  discount_toman: number
  final_amount_toman: number
  message: string
}

export interface CouponItem {
  id: string
  code: string
  discount_type: string
  discount_value: number
  min_order_amount_toman: number
  max_discount_toman: number
  per_user_limit: number
  max_usage: number
  current_usage: number
  category: string
  label?: string
  starts_at?: string
  expires_at?: string
  show_in_cart?: boolean
  is_active: boolean
  created_at: string
}

export interface CustomerNotificationItem {
  id: string
  title: string
  message: string
  type: string
  link?: string
  is_read: boolean
  created_at: string
}

export interface NotificationListResponse {
  total: number
  unread_count: number
  items: CustomerNotificationItem[]
}

export interface ReferralStats {
  system_status?: 'active' | 'coming_soon' | 'disabled'
  referral_code: string
  referral_url: string
  commission_rate_percent: number
  total_referrals: number
  successful_orders: number
  total_commission_toman: number
  withdrawable_commission_toman: number
  bonus_amount_toman?: number
  min_withdraw_toman?: number
}

export interface InventoryItem {
  id: string
  product_id: string
  product_title: string
  item_type: string
  status: string
  cost_usd: number
  cost_toman: number
  expiration_date?: string
  batch_tag?: string
  reserved_order_id?: string
  delivered_at?: string
  created_at: string
  payload_preview?: string
}

export interface InventoryStats {
  total_count: number
  available_count: number
  reserved_count: number
  sold_delivered_count: number
  void_count: number
}

export interface WalletLedgerItem {
  id: string
  transaction_number: string
  title: string
  type: string
  amount_toman: number
  status: string
  payment_method: string
  payment_ref_id?: string
  created_at: string
}

// Social Proof & Buyer Reviews Types

export interface ReviewItem {
  id: string
  product_id: string
  product_slug: string
  product_title: string
  order_id?: string
  order_number?: string
  customer_name: string
  customer_phone?: string
  customer_avatar?: string
  customer_email?: string
  rating: number
  comment: string
  experience_tags: string[]
  status: 'pending' | 'approved' | 'rejected'
  is_verified_buyer: boolean
  is_featured: boolean
  helpful_count: number
  admin_reply?: string
  admin_reply_author?: string
  admin_replied_at?: string
  rejection_reason?: string
  created_at: string
}

export interface RatingBreakdown {
  star_5: number
  star_4: number
  star_3: number
  star_2: number
  star_1: number
  star_5_percent: number
  star_4_percent: number
  star_3_percent: number
  star_2_percent: number
  star_1_percent: number
}

export interface ExperienceTagSummary {
  tag: string
  count: number
  percent: number
}

export interface ProductReviewsSummary {
  average_rating: number
  total_reviews: number
  rating_breakdown: RatingBreakdown
  top_tags: ExperienceTagSummary[]
  verified_buyers_count: number
  satisfaction_rate: number
}

export interface ProductReviewsResponse {
  summary: ProductReviewsSummary
  reviews: ReviewItem[]
  total: number
}

export interface SubmitReviewRequest {
  product_id?: string
  product_slug?: string
  order_id?: string
  order_number?: string
  order_access_token?: string
  customer_phone?: string
  customer_name?: string
  rating: number
  comment?: string
  experience_tags?: string[]
}

export interface SubmitReviewResponse {
  review_id: string
  status: string
  message: string
  requires_approval: boolean
}

export interface ReviewEligibilityResponse {
  eligible: boolean
  reason?: string
  order_id?: string
  order_number?: string
  product_title?: string
  existing_review?: ReviewItem
}

export interface AdminReviewStats {
  total_reviews: number
  pending_reviews: number
  approved_reviews: number
  rejected_reviews: number
  average_rating: number
}

export interface AdminReviewListResponse {
  items: ReviewItem[]
  total: number
  stats: AdminReviewStats
}

// Support & Real Ticketing Engine Types

export type TicketStatusType =
  | 'awaiting_admin' // در انتظار پاسخ پشتیبان
  | 'awaiting_user' // در انتظار پاسخ کاربر
  | 'in_progress' // در حال بررسی
  | 'resolved' // حل شده
  | 'closed' // بسته شده

export type TicketPriorityType = 'low' | 'medium' | 'high' | 'urgent'

export interface TicketAttachment {
  id: string
  file_name: string
  file_url: string
  file_size: number
  mime_type: string
  is_image: boolean
}

export interface TicketMessage {
  id: string
  ticket_id: string
  sender_type: 'customer' | 'admin' | 'system'
  sender_id: string
  sender_name: string
  message: string
  attachments: TicketAttachment[]
  is_internal?: boolean
  created_at: string
}

export interface TicketItem {
  id: string
  ticket_number: string
  customer_id: string
  customer_phone: string
  customer_name: string
  customer_email: string
  subject: string
  department: string
  priority: TicketPriorityType
  status: TicketStatusType
  related_order_no?: string
  assigned_admin_name?: string
  satisfaction_rating?: number
  satisfaction_comment?: string
  last_reply_at?: string
  last_reply_by: 'customer' | 'admin'
  messages_count: number
  created_at: string
  updated_at: string
}

export interface TicketDetailResponse {
  ticket: TicketItem
  messages: TicketMessage[]
}

export interface CreateTicketPayload {
  subject: string
  department: string
  priority?: TicketPriorityType
  related_order_no?: string
  message: string
  attachments?: TicketAttachment[]
}

export interface ReplyTicketPayload {
  message: string
  attachments?: TicketAttachment[]
}

export interface AdminReplyTicketPayload {
  message: string
  is_internal?: boolean
  attachments?: TicketAttachment[]
  status?: TicketStatusType
}

export interface AdminUpdateTicketPayload {
  status?: TicketStatusType
  priority?: TicketPriorityType
  department?: string
  assigned_admin_name?: string
}

export interface AdminTicketStats {
  total: number
  awaiting_admin: number
  awaiting_user: number
  in_progress: number
  resolved: number
  closed: number
}

export interface AdminTicketListResponse {
  items: TicketItem[]
  total: number
  stats: AdminTicketStats
}

// ==========================================
// Official Tax Invoice & Billing Interfaces
// ==========================================

export interface SellerBillingInfo {
  company_name: string
  brand_fa: string
  national_id: string
  economic_code: string
  registration_no: string
  postal_code: string
  province: string
  city: string
  address: string
  phone: string
  email: string
  website: string
  tax_memory_id: string
  stamp_signature_url: string
}

export interface BuyerBillingInfo {
  is_corporate: boolean
  company_name?: string
  full_name: string
  national_id?: string
  economic_code?: string
  registration_no?: string
  postal_code?: string
  address?: string
  phone: string
  email?: string
}

export interface InvoiceItem {
  row_index: number
  product_id: string
  product_title: string
  product_slug: string
  delivery_type: string
  quantity: number
  unit_price_toman: number
  subtotal_toman: number
  discount_toman: number
  total_after_discount_toman: number
  tax_rate_percent: number
  tax_toman: number
  final_amount_toman: number
}

export interface OfficialInvoice {
  invoice_number: string
  order_number: string
  order_id: string
  invoice_type: 'proforma' | 'official'
  invoice_type_fa: string
  issue_date: string
  issue_date_jalali: string
  paid_at?: string
  paid_at_jalali?: string
  payment_method: string
  payment_method_fa: string
  payment_ref_id?: string
  payment_authority?: string
  payment_status: string
  payment_status_fa: string
  seller: SellerBillingInfo
  buyer: BuyerBillingInfo
  items: InvoiceItem[]
  subtotal_toman: number
  total_discount_toman: number
  amount_after_discount_toman: number
  tax_rate_percent: number
  total_tax_toman: number
  final_total_toman: number
  final_total_toman_words: string
  final_total_rials: number
  notes: string
}

export interface UpdateBuyerInvoicePayload {
  is_corporate: boolean
  company_name?: string
  full_name?: string
  national_id?: string
  economic_code?: string
  registration_no?: string
  postal_code?: string
  address?: string
  phone?: string
  email?: string
}

export interface BillingSettings {
  seller_company_name: string
  seller_brand_fa: string
  seller_national_id: string
  seller_economic_code: string
  seller_registration_no: string
  seller_postal_code: string
  seller_province: string
  seller_city: string
  seller_address: string
  seller_phone: string
  seller_email: string
  seller_website: string
  vat_percent: number
  vat_enabled: boolean
  invoice_notes: string
  tax_memory_id: string
  stamp_signature_url: string
}

// -----------------------------------------------------------------------------
// Admin 360-Degree Customer Management & Orders Enhancement
// -----------------------------------------------------------------------------

export type CustomerTier = 'standard' | 'colleague' | 'vip'

export interface AdminCustomerListItem {
  id: string
  phone: string
  avatar_url?: string
  first_name?: string
  last_name?: string
  full_name: string
  email: string
  tier: CustomerTier
  balance_toman: number
  referral_code: string
  referral_balance_toman: number
  total_orders_count: number
  store_orders_count: number
  virtual_orders_count: number
  total_spent_toman: number
  is_active: boolean
  is_admin: boolean
  block_reason?: string
  internal_notes?: string
  last_login_at?: string
  is_online: boolean
  created_at: string
}

export interface AdminListCustomersRequest {
  search?: string
  status?: 'all' | 'active' | 'blocked'
  has_balance?: boolean
  has_referral?: boolean
  profile_completed?: boolean
  tier?: 'all' | 'standard' | 'colleague' | 'vip'
  sort_by?:
    | 'created_at'
    | 'last_login_at'
    | 'total_spent'
    | 'balance'
    | 'referral_balance'
    | 'profile_completed'
  sort_order?: 'desc' | 'asc'
  page?: number
  page_size?: number
}

export interface AdminListCustomersResponse {
  customers: AdminCustomerListItem[]
  total: number
  page: number
  page_size: number
  total_active: number
  total_blocked: number
  total_vip: number
  total_balance_toman: number
}

export interface AdminCustomerOrderBrief {
  id: string
  order_number: string
  status: string
  delivery_type: string
  total_amount_toman: number
  payment_method: string
  product_title: string
  delivered_payload?: string
  items: any[]
  created_at: string
  paid_at?: string
}

export interface AdminReferredUserItem {
  id: string
  phone: string
  full_name: string
  created_at: string
}

export interface AdminCustomerAffiliateStats {
  referral_code: string
  referred_count: number
  total_commission_toman: number
  transferred_commission_toman: number
  available_commission_toman: number
  referred_users: AdminReferredUserItem[]
  commissions: any[]
}

export interface AdminCustomerDetail360Response {
  customer: AdminCustomerListItem
  wallet_transactions: any[]
  orders: AdminCustomerOrderBrief[]
  virtual_numbers: any[]
  affiliate_stats: AdminCustomerAffiliateStats
  audit_logs: any[]
}

export interface AdminAdjustCustomerWalletRequest {
  amount_toman: number
  action: 'credit' | 'debit'
  reason: string
}

export interface AdminUpdateCustomerStatusRequest {
  is_active?: boolean
  block_reason?: string
  tier?: CustomerTier
  internal_notes?: string
  full_name?: string
  email?: string
  new_password?: string
}

export interface AdminSendCustomerSMSRequest {
  message: string
  template_id?: number
}

export interface AdminReplaceCustomerKeyRequest {
  order_item_id: string
  new_payload: string
  reason?: string
}

export interface AdminOrderListResult {
  orders: any[]
  total: number
  page: number
  page_size: number
}

export interface AdminUpdateOrderStatusRequest {
  status: string
  operator_notes?: string
  refund_to_wallet?: boolean
}

// ---------------- BLOG & KNOWLEDGE BASE (SEO ENGINE) TYPES ----------------

export interface ContentCategory {
  id: string
  parent_id?: string
  name: string
  slug: string
  type: 'blog' | 'help' | 'product'
  icon: string
  description?: string
  sort_order: number
  is_active: boolean
  article_count?: number
  children?: ContentCategory[]
}

export interface TOCItem {
  id: string
  text: string
  level: number
}

export interface FooterTrustBadge {
  id: string
  title: string
  image_url: string
  link_url?: string
  is_active: boolean
}

export interface ArticleComment {
  id: string
  article_id: string
  article_title?: string
  article_slug?: string
  author_name: string
  email?: string
  content: string
  status: 'pending' | 'approved' | 'rejected'
  admin_reply?: string
  created_at: string
}

export interface ArticleListItem {
  id: string
  title: string
  slug: string
  excerpt: string
  cover_image: string
  category_slug: string
  category_name: string
  tags: string[]
  author_name: string
  author_role: string
  author_avatar?: string
  reading_time_minutes: number
  view_count: number
  like_count: number
  is_featured: boolean
  is_published: boolean
  published_at?: string
  related_product_title?: string
  related_product_slug?: string
  created_at: string
}

export interface ArticleDetail extends ArticleListItem {
  content: string
  related_product_id?: string
  related_product_price?: number
  meta_title?: string
  meta_description?: string
  meta_keywords?: string
  canonical_url?: string
  table_of_contents: TOCItem[]
  comments: ArticleComment[]
  related_articles: ArticleListItem[]
  updated_at: string
}

export interface HelpGuideListItem {
  id: string
  title: string
  slug: string
  excerpt: string
  category_slug: string
  category_name: string
  icon: string
  difficulty: string
  service_target: string
  author_name?: string
  author_role?: string
  author_avatar?: string
  reading_time_minutes: number
  view_count: number
  helpful_yes: number
  helpful_no: number
  is_featured: boolean
  is_published: boolean
  published_at?: string
  related_product_title?: string
  related_product_slug?: string
  created_at: string
}

export interface HelpGuideDetail extends HelpGuideListItem {
  content: string
  related_product_id?: string
  related_product_price?: number
  meta_title?: string
  meta_description?: string
  meta_keywords?: string
  table_of_contents: TOCItem[]
  related_guides: HelpGuideListItem[]
  updated_at: string
}

export interface ContentListResponse<T> {
  items: T[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

export interface CreateArticlePayload {
  title: string
  slug: string
  excerpt: string
  content: string
  cover_image: string
  category_slug: string
  category_name: string
  tags: string[]
  author_name: string
  author_role: string
  author_avatar?: string
  reading_time_minutes?: number
  is_featured: boolean
  is_published?: boolean
  related_product_id?: string
  related_product_title?: string
  related_product_slug?: string
  related_product_price?: number
  meta_title?: string
  meta_description?: string
  meta_keywords?: string
  canonical_url?: string
}

export interface CreateHelpGuidePayload {
  title: string
  slug: string
  excerpt: string
  content: string
  category_slug: string
  category_name: string
  icon: string
  difficulty: string
  service_target: string
  author_name?: string
  author_role?: string
  author_avatar?: string
  reading_time_minutes?: number
  sort_order: number
  is_featured: boolean
  is_published?: boolean
  related_product_id?: string
  related_product_title?: string
  related_product_slug?: string
  related_product_price?: number
  meta_title?: string
  meta_description?: string
  meta_keywords?: string
}

export interface ContentTemplate {
  id: string
  title: string
  slug: string
  type: 'all' | 'blog' | 'help'
  icon: string
  description?: string
  template_content: string
  sort_order: number
  is_active: boolean
}

export interface ServiceTarget {
  id: string
  key: string
  label: string
  icon: string
  sort_order: number
  is_active: boolean
}

// ==========================================
// BI & Business Intelligence Analytics Types
// ==========================================
export interface AdminBIKPIs {
  total_revenue_toman: number
  total_revenue_usdt: number
  total_cogs_toman: number
  total_cogs_usdt: number
  gross_profit_toman: number
  gross_profit_usdt: number
  gross_margin_percent: number
  total_orders: number
  paid_orders: number
  conversion_rate_percent: number
  average_order_value_toman: number
  average_order_value_usdt: number
  total_customers: number
  total_registered_users?: number
  new_registered_users?: number
  virtual_numbers_revenue: number
  virtual_numbers_count: number
  store_products_revenue: number
  store_products_count: number
  total_article_views?: number
  total_article_likes?: number
  total_help_views?: number
  total_helpful_votes?: number
}

export interface AdminBITimeSeriesPoint {
  period_label: string
  date: string
  revenue_toman: number
  revenue_usdt: number
  cogs_toman: number
  cogs_usdt: number
  gross_profit_toman: number
  gross_profit_usdt: number
  gross_margin: number
  total_orders: number
  paid_orders: number
  conversion_rate: number
}

export interface AdminBITopProduct {
  product_id: string
  title_fa: string
  slug: string
  category: string
  units_sold: number
  revenue_toman: number
  cogs_toman: number
  gross_profit_toman: number
  margin_percent: number
}

export interface AdminBITopCountry {
  country: string
  country_name_fa: string
  country_flag: string
  orders_count: number
  revenue_toman: number
  top_service: string
}

export interface AdminBILoyaltyDistribution {
  tier_code: string
  tier_name: string
  tier_name_en: string
  badge_color: string
  discount_percent: number
  customer_count: number
  total_spent_toman: number
  percentage_of_users: number
  percentage_of_sales: number
}

export interface AdminBIOverviewResponse {
  kpis: AdminBIKPIs
  time_series: AdminBITimeSeriesPoint[]
  top_products: AdminBITopProduct[]
  top_countries: AdminBITopCountry[]
  loyalty_stats: AdminBILoyaltyDistribution[]
  effective_usd_rate: number
  generated_at: string
}

export interface AdminBIOverviewRequest {
  range?: '7d' | '30d' | '90d' | '1y' | 'all'
  group_by?: 'daily' | 'weekly' | 'monthly'
  start_date?: string
  end_date?: string
}

// ==========================================
// Loyalty Club & VIP Tiers Types
// ==========================================
export interface LoyaltyTier {
  id: string
  code: string
  name: string
  name_en?: string
  min_spend_toman: number
  discount_percent: number
  queue_priority: number
  badge_color: string
  badge_gradient?: string
  icon: string
  description?: string
  perks: string[]
  order_index: number
  is_active: boolean
  user_count?: number
  created_at?: string
  updated_at?: string
}

export interface CreateOrUpdateLoyaltyTierRequest {
  code: string
  name: string
  name_en?: string
  min_spend_toman: number
  discount_percent: number
  queue_priority: number
  badge_color: string
  badge_gradient?: string
  icon: string
  description?: string
  perks: string[]
  order_index: number
  is_active?: boolean
}

export interface CustomerLoyaltyProfile {
  system_status?: 'active' | 'coming_soon' | 'disabled'
  current_tier: LoyaltyTier
  next_tier?: LoyaltyTier | null
  total_spent_toman: number
  monthly_spent_toman: number
  period: 'monthly_30d' | 'all_time'
  active_spent_toman: number
  required_for_next: number
  progress_percent: number
  all_tiers: LoyaltyTier[]
  active_discount_pct: number
  total_saved_toman: number
}
