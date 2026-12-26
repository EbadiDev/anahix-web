import {
  Bot,
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  HelpCircle,
  Key,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react'
import type React from 'react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { apiService } from '../../services/api'
import type { BotProviderSetting, InstantDeliverySettings } from '../../types'
import { formatToman } from '../../utils/formatters'
import { ModalCloseButton } from '../vibefarsi/ModalCloseButton'
import { useNotification } from '../vibefarsi/NotificationContext'
import { useLocalPage } from '../vibefarsi/Pager'
import { SearchInput } from '../vibefarsi/SearchInput'
import { ToggleSwitch } from '../vibefarsi/ToggleSwitch'

const BOT_DOCS_GUIDE: Record<
  string,
  {
    botHandle: string
    keyPrefix: string
    defaultUrl: string
    helpText: string
    docsUrl: string
  }
> = {
  insightx: {
    botHandle: '@insightXpro_bot',
    keyPrefix: 'یک رشته متنی هش (مثال: isk_live_...)',
    defaultUrl: 'https://api.insightxpro.store',
    helpText:
      'در ربات تلگرام @insightXpro_bot دستور /api را ارسال کرده و کلید تولید شده را وارد نمایید. موجودی به تتر است.',
    docsUrl: 'https://api.insightxpro.store/docs',
  },
  stackvault: {
    botHandle: '@stackvault_bot',
    keyPrefix: 'با پیشوند svr_ شروع می‌شود (مثال: svr_...)',
    defaultUrl: 'https://decohomz.com/reseller-api/v1',
    helpText:
      'در بات تلگرام @stackvault_bot وارد بخش Reseller API شوید و توکن را کپی کنید. مجهز به پرمیوم و استارز تلگرام.',
    docsUrl: 'https://stackvault.shop/docs',
  },
  paglu: {
    botHandle: '@Paglu_Shopp_Bot',
    keyPrefix: 'با پیشوند LootPaglu_ شروع می‌شود (مثال: LootPaglu_...)',
    defaultUrl: 'https://lootpaglu.in',
    helpText:
      'کلید اختصاصی ریسلر را از پنل lootpaglu.in یا بات @Paglu_Shopp_Bot دریافت فرمایید (ارز کریپتو تتر).',
    docsUrl: 'https://lootpaglu.in',
  },
  jero: {
    botHandle: '@JeroAccountsBot',
    keyPrefix: 'کلید Bearer اختصاصی ریسلر',
    defaultUrl: 'https://api.jeroaccounts.com/api/reseller',
    helpText:
      'از بات تلگرام @JeroAccountsBot درخواست دسترسی Reseller فرمایید. مجهز به نصب خودکار المنتور/رنک‌مث و دانلود UI8.',
    docsUrl: 'https://api.jeroaccounts.com/api/reseller',
  },
  aisubs: {
    botHandle: 'aisubs.id/akun',
    keyPrefix: 'با پیشوند aisk_ شروع می‌شود',
    defaultUrl: 'https://aisubs.id/api/v1',
    helpText:
      'از صفحه اکانت در aisubs.id/akun کلید API بسازید. کیف پول IDR/USD را شارژ کنید؛ هر خرید مستقیم از موجودی کسر می‌شود و تحویل فوری است.',
    docsUrl: 'https://aisubs.id',
  },
  supreme: {
    botHandle: '@SupremeLeaderShopBot',
    keyPrefix: 'با پیشوند hash: شروع می‌شود (مثال: hash:d2c480e8...)',
    defaultUrl: 'https://telegram-shop-bot-production-48fa.up.railway.app',
    helpText:
      'در بات تلگرام @SupremeLeaderShopBot روی گزینه YOUR API KEY بزنید و کلید را کپی کنید.',
    docsUrl: 'https://telegram-shop-bot-production-48fa.up.railway.app',
  },
}

const DEFAULT_FALLBACK_BOTS: BotProviderSetting[] = [
  {
    key: 'insightx',
    name_fa: 'InsightX Store',
    enabled: true,
    has_api_key: false,
    api_key_masked: '',
    base_url: 'https://api.insightxpro.store',
    margin_percent: 25,
    balance_usd: 0,
    balance_toman: 0,
    status_message: 'نیاز به کلید',
    is_connected: false,
  },
  {
    key: 'stackvault',
    name_fa: 'StackVault Digital',
    enabled: true,
    has_api_key: false,
    api_key_masked: '',
    base_url: 'https://decohomz.com/reseller-api/v1',
    margin_percent: 25,
    balance_usd: 0,
    balance_toman: 0,
    status_message: 'نیاز به کلید',
    is_connected: false,
  },
  {
    key: 'paglu',
    name_fa: 'Loot Paglu',
    enabled: false,
    has_api_key: false,
    api_key_masked: '',
    base_url: 'https://lootpaglu.in',
    margin_percent: 25,
    balance_usd: 0,
    balance_toman: 0,
    status_message: 'نیاز به کلید',
    is_connected: false,
  },
  {
    key: 'jero',
    name_fa: 'Jero Accounts',
    enabled: false,
    has_api_key: false,
    api_key_masked: '',
    base_url: 'https://api.jeroaccounts.com/api/reseller',
    margin_percent: 25,
    balance_usd: 0,
    balance_toman: 0,
    status_message: 'نیاز به کلید',
    is_connected: false,
  },
  {
    key: 'aisubs',
    name_fa: 'AISUBS Reseller',
    enabled: true,
    has_api_key: false,
    api_key_masked: '',
    base_url: 'https://aisubs.id/api/v1',
    margin_percent: 25,
    balance_usd: 0,
    balance_toman: 0,
    status_message: 'نیاز به کلید',
    is_connected: false,
  },
  {
    key: 'supreme',
    name_fa: 'Supreme Leader Shop',
    enabled: false,
    has_api_key: false,
    api_key_masked: '',
    base_url: 'https://telegram-shop-bot-production-48fa.up.railway.app',
    margin_percent: 25,
    balance_usd: 0,
    balance_toman: 0,
    status_message: 'نیاز به کلید',
    is_connected: false,
  },
]

export const AdminBotSettingsView: React.FC = () => {
  const { success: notifySuccess, error: notifyError } = useNotification()

  const [botProviders, setBotProviders] = useState<BotProviderSetting[]>([])
  const [_deliverySettings, setDeliverySettings] =
    useState<InstantDeliverySettings | null>(null)
  const [loadingBots, setLoadingBots] = useState(false)
  const [testingKey, setTestingKey] = useState<Record<string, boolean>>({})

  // Add Custom Bot Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [supplierAlerts, setSupplierAlerts] = useState<any[]>([])
  const [supplierProducts, setSupplierProducts] = useState<any[]>([])
  const [supplierSearch, setTableQuery] = useState('')
  const supplierProductsMatching = supplierProducts.filter((item) =>
    `${String(item.name)} ${String(item.external_id)}`
      .toLowerCase()
      .includes(supplierSearch.trim().toLowerCase()),
  )
  const supplierProductsPage = useLocalPage(supplierSearch)
  const [pricingRules, setPricingRules] = useState<any[]>([])
  const [selectedSourceProducts, setSelectedSourceProducts] = useState('aisubs')
  const [syncingAll, setSyncingAll] = useState(false)
  const [newRule, setNewRule] = useState({
    name: '',
    scope_type: 'global',
    scope_key: '*',
    margin_percent: '',
    fixed_markup_toman: '',
    min_price_toman: '',
    max_price_toman: '',
    rounding_step: '500',
    priority: '0',
  })
  const [profitReport, setProfitReport] = useState<any>(null)
  const [profitGroupBy, setProfitGroupBy] = useState('source')
  const [topupForm, setTopupForm] = useState({
    currency: 'USD',
    amount: '',
    note: '',
  })
  const [topups, setTopups] = useState<any[]>([])
  const [bindingForm, setBindingForm] = useState({
    product_id: '',
    source_key: 'aisubs',
    external_id: '',
    priority: '200',
  })

  const [newBotKey, setNewBotKey] = useState('')
  const [newBotName, setNewBotName] = useState('')
  const [newBotBaseURL, setNewBotBaseURL] = useState('')
  const [newBotAPIKey, setNewBotAPIKey] = useState('')
  const [addingBot, setAddingBot] = useState(false)

  // Form states per bot
  const [formData, setFormData] = useState<
    Record<
      string,
      {
        api_key: string
        base_url: string
        proxy_url: string
        currency: string
        priority: number
        margin_percent: number
        enabled: boolean
        show_key: boolean
        saving: boolean
      }
    >
  >({})

  const [missing, setMissing] = useState<string[]>([])
  const loadData = async () => {
    setMissing([])
    const unavailable = (label: string) => () =>
      setMissing((prev) => (prev.includes(label) ? prev : [...prev, label]))
    setLoadingBots(true)
    try {
      const [botList, dSettings] = await Promise.all([
        apiService.getBotProviderSettings().catch(() => []),
        apiService.getInstantDeliverySettings().catch(() => null),
      ])
      const activeBots = botList.length > 0 ? botList : DEFAULT_FALLBACK_BOTS
      setBotProviders(activeBots)
      setDeliverySettings(dSettings)
      apiService
        .getSupplierAlerts()
        .then(setSupplierAlerts)
        .catch(unavailable('هشدارها'))
      apiService
        .getPricingRules()
        .then(setPricingRules)
        .catch(unavailable('قوانین قیمت‌گذاری'))
      apiService
        .getSupplierProducts(selectedSourceProducts)
        .then(setSupplierProducts)
        .catch(unavailable('فهرست محصولات'))
      apiService
        .getProfitReport({ group_by: profitGroupBy })
        .then(setProfitReport)
        .catch(unavailable('گزارش سود'))
      apiService
        .getSupplierTopups(selectedSourceProducts)
        .then(setTopups)
        .catch(unavailable('تاریخچه شارژ'))

      // Initialize form state
      const initialForm: Record<string, any> = {}
      for (const bot of activeBots) {
        initialForm[bot.key] = {
          api_key: '',
          base_url: bot.base_url || '',
          proxy_url: bot.proxy_url || '',
          currency: bot.currency || 'USD',
          priority: bot.priority ?? 100,
          margin_percent: bot.margin_percent ?? 25,
          enabled: bot.enabled,
          show_key: false,
          saving: false,
        }
      }
      setFormData(initialForm)
    } finally {
      setLoadingBots(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleFieldChange = (botKey: string, field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [botKey]: {
        ...prev[botKey],
        [field]: value,
      },
    }))
  }

  // Save Settings for a bot
  const handleSaveBot = async (botKey: string) => {
    const data = formData[botKey]
    if (!data) return

    handleFieldChange(botKey, 'saving', true)
    try {
      const payload: any = {
        key: botKey,
        enabled: data.enabled,
        base_url: data.base_url.trim(),
        proxy_url: (data.proxy_url || '').trim(),
        currency: data.currency || 'USD',
        priority: Number(data.priority) || 100,
        margin_percent: Number(data.margin_percent),
      }
      if (data.api_key.trim()) {
        payload.api_key = data.api_key.trim()
      }

      await apiService.updateBotProviderSettings(payload)
      notifySuccess(
        'تنظیمات ذخیره شد',
        `تنظیمات ربات @${botKey} با موفقیت در پایگاه داده ذخیره گردید.`,
      )
      loadData()
    } catch (err: any) {
      notifyError('خطا در ذخیره تنظیمات', err.message)
    } finally {
      handleFieldChange(botKey, 'saving', false)
    }
  }

  // Test Connection separately
  const handleTestBot = async (botKey: string) => {
    const data = formData[botKey]
    setTestingKey((prev) => ({ ...prev, [botKey]: true }))
    try {
      const res = await apiService.testBotProviderConnection({
        key: botKey,
        api_key: data?.api_key?.trim() ? data.api_key.trim() : undefined,
        base_url: data?.base_url?.trim() ? data.base_url.trim() : undefined,
      })
      if (res.is_connected) {
        notifySuccess('تست اتصال موفق', res.message)
        loadData()
      } else {
        notifyError('تست اتصال ناموفق', res.message)
      }
    } catch (err: any) {
      notifyError('خطا در تست اتصال', err.message || 'خطای غیرمنتظره شبکه')
    } finally {
      setTestingKey((prev) => ({ ...prev, [botKey]: false }))
    }
  }

  // Handle Add Custom Bot
  const handleAddCustomBot = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newBotKey.trim() || !newBotName.trim()) return

    setAddingBot(true)
    try {
      const cleanKey = newBotKey
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, '')
      await apiService.updateBotProviderSettings({
        key: cleanKey,
        enabled: true,
        base_url: newBotBaseURL.trim(),
        api_key: newBotAPIKey.trim(),
      })
      notifySuccess(
        'ربات جدید اضافه شد',
        `پرووایدر ${newBotName} با موفقیت ثبت گردید.`,
      )
      setIsAddModalOpen(false)
      setNewBotKey('')
      setNewBotName('')
      setNewBotBaseURL('')
      setNewBotAPIKey('')
      loadData()
    } catch (err: any) {
      notifyError('خطا در افزودن ربات', err.message)
    } finally {
      setAddingBot(false)
    }
  }

  const loadPersistedProducts = (src: string) => {
    setSelectedSourceProducts(src)
    apiService
      .getSupplierProducts(src)
      .then(setSupplierProducts)
      .catch(() => {})
  }

  const handleSyncAll = async () => {
    setSyncingAll(true)
    try {
      const res = await apiService.syncAllSupplierCatalogs()
      notifySuccess(
        'همگام‌سازی انجام شد',
        `${res?.synced || 0} منبع به‌روزرسانی شد`,
      )
      loadData()
    } catch (err: any) {
      notifyError('خطا در همگام‌سازی', err.message)
    } finally {
      setSyncingAll(false)
    }
  }

  const handleCreatePricingRule = async () => {
    try {
      await apiService.createPricingRule({
        name: newRule.name || 'قانون جدید',
        scope_type: newRule.scope_type,
        scope_key: newRule.scope_key || '*',
        margin_percent:
          newRule.margin_percent !== ''
            ? Number(newRule.margin_percent)
            : undefined,
        fixed_markup_toman:
          newRule.fixed_markup_toman !== ''
            ? Number(newRule.fixed_markup_toman)
            : undefined,
        min_price_toman:
          newRule.min_price_toman !== ''
            ? Number(newRule.min_price_toman)
            : undefined,
        max_price_toman:
          newRule.max_price_toman !== ''
            ? Number(newRule.max_price_toman)
            : undefined,
        rounding_step:
          newRule.rounding_step !== ''
            ? Number(newRule.rounding_step)
            : undefined,
        priority: Number(newRule.priority) || 0,
        enabled: true,
      })
      notifySuccess('قانون قیمت‌گذاری ذخیره شد', 'قانون جدید با موفقیت ایجاد شد')
      setNewRule({
        name: '',
        scope_type: 'global',
        scope_key: '*',
        margin_percent: '',
        fixed_markup_toman: '',
        min_price_toman: '',
        max_price_toman: '',
        rounding_step: '500',
        priority: '0',
      })
      apiService
        .getPricingRules()
        .then(setPricingRules)
        .catch(() => {})
    } catch (err: any) {
      notifyError('خطا در ذخیره قانون', err.message)
    }
  }

  const handleDeletePricingRule = async (id: string) => {
    try {
      await apiService.deletePricingRule(id)
      apiService
        .getPricingRules()
        .then(setPricingRules)
        .catch(() => {})
    } catch (err: any) {
      notifyError('خطا در حذف قانون', err.message)
    }
  }

  const loadProfit = (groupBy: string) => {
    setProfitGroupBy(groupBy)
    apiService
      .getProfitReport({ group_by: groupBy })
      .then(setProfitReport)
      .catch(() => {})
  }

  const handleTopup = async () => {
    try {
      await apiService.createSupplierTopup(selectedSourceProducts, {
        currency: topupForm.currency,
        amount: Number(topupForm.amount),
        note: topupForm.note,
      })
      notifySuccess('شارژ ثبت شد', 'مبلغ شارژ تامین‌کننده در دفتر ثبت گردید')
      setTopupForm({ currency: topupForm.currency, amount: '', note: '' })
      apiService
        .getSupplierTopups(selectedSourceProducts)
        .then(setTopups)
        .catch(() => {})
    } catch (err: any) {
      notifyError('خطا در ثبت شارژ', err.message)
    }
  }

  const handleBindingSave = async () => {
    if (!bindingForm.product_id.trim() || !bindingForm.external_id.trim()) {
      notifyError('اطلاعات ناقص', 'شناسه محصول و شناسه خارجی الزامی است')
      return
    }
    try {
      await apiService.upsertProductSourceBinding(
        bindingForm.product_id.trim(),
        {
          source_key: bindingForm.source_key,
          external_id: bindingForm.external_id.trim(),
          priority: Number(bindingForm.priority) || 200,
          enabled: true,
        },
      )
      notifySuccess(
        'منبع محصول ذخیره شد',
        'منبع جایگزین/اصلی برای محصول ثبت شد',
      )
      setBindingForm({ ...bindingForm, product_id: '', external_id: '' })
    } catch (err: any) {
      notifyError('خطا در ذخیره منبع', err.message)
    }
  }

  return (
    <div className="space-y-6 text-foreground text-right" dir="rtl">
      {missing.length > 0 && (
        <div
          role="status"
          className="rounded-control bg-muted border p-4 text-xs leading-6"
        >
          دریافت این اطلاعات از سرور ممکن نشد — {missing.join('، ')}.
          <button
            type="button"
            className="ms-3 underline"
            onClick={loadData}
            disabled={loadingBots}
          >
            تلاش دوباره
          </button>
        </div>
      )}
      {/* Top Banner */}
      <div className="bg-card p-5 rounded-surface border border-border/80 shadow-surface flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h4 className="text-sm sm:text-base font-black text-foreground flex items-center gap-2">
            <Key className="w-4 h-4 text-brand" />
            مدیریت کلیدهای API ربات‌ها و تامین‌کنندگان (API Keys Desk)
          </h4>
          <p className="text-xs text-muted-foreground mt-0.5">
            ثبت، ذخیره، تست اتصال و پایش اعتبار کیف پول ربات‌های تحویل آنی
          </p>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto flex-wrap">
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="h-9 px-3.5 rounded-control bg-primary hover:bg-primary-hover text-primary-foreground text-xs font-black shadow-control flex items-center gap-1.5 cursor-pointer duration-motion active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" />
            <span>افزودن ربات جدید</span>
          </button>

          <button
            type="button"
            onClick={loadData}
            disabled={loadingBots}
            className="h-9 px-3.5 rounded-control border border-border/60 bg-secondary text-secondary-foreground text-xs font-bold hover:bg-muted flex items-center gap-1.5 cursor-pointer shadow-control"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loadingBots ? 'animate-spin text-brand' : ''}`}
            />
            <span>استعلام زنده</span>
          </button>
        </div>
      </div>

      {/* Bot Configuration Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {botProviders.map((bot) => {
          const form = formData[bot.key] || {
            api_key: '',
            base_url: bot.base_url || '',
            proxy_url: bot.proxy_url || '',
            currency: bot.currency || 'USD',
            priority: bot.priority ?? 100,
            margin_percent: bot.margin_percent ?? 25,
            enabled: bot.enabled,
            show_key: false,
            saving: false,
          }

          return (
            <div
              key={bot.key}
              className="bg-card rounded-surface border border-border/80 shadow-surface p-5 space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3.5">
                {/* Card Header */}
                <div className="flex items-start justify-between border-b border-border/60 pb-3">
                  <div>
                    <h5 className="font-black text-sm text-foreground flex items-center gap-2 font-latin">
                      <Bot className="w-4 h-4 text-brand" />
                      <span>{bot.name_fa}</span>
                    </h5>
                    <span className="font-mono font-latin text-[11px] text-muted-foreground">
                      @{bot.key}
                    </span>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-control ${
                      bot.is_connected
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : bot.has_api_key
                          ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                          : 'bg-muted text-muted-foreground border border-border/60'
                    }`}
                  >
                    {bot.is_connected
                      ? '🟢 متصل و فعال'
                      : bot.has_api_key
                        ? '🟡 نیاز به بررسی'
                        : '⚪ بدون کلید'}
                  </span>
                </div>

                {/* Balance Display */}
                <div className="p-3 rounded-control bg-muted/20 border border-border/60 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[11px] text-muted-foreground block">
                      مانده کیف پول:
                    </span>
                    <span className="font-mono font-latin font-bold text-sm text-foreground">
                      ${bot.balance_usd?.toFixed(2) || '0.00'} USD
                    </span>
                    {(bot.balance_idr || 0) > 0 && (
                      <span className="font-mono font-latin text-[10px] text-muted-foreground block">
                        {formatToman(bot.balance_idr || 0)} IDR
                      </span>
                    )}
                  </div>
                  <div className="text-left font-sans text-xs text-muted-foreground">
                    معادل: {formatToman(bot.balance_toman || 0)} تومان
                  </div>
                </div>

                {/* Documentation Guidance Box */}
                {BOT_DOCS_GUIDE[bot.key] && (
                  <div className="p-3 rounded-control bg-brand/5 border border-brand/20 space-y-1.5 text-xs text-right">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-brand flex items-center gap-1 text-[11px]">
                        <HelpCircle className="w-3.5 h-3.5" />
                        <span>راهنمای دریافت کلید:</span>
                      </span>
                      <a
                        href={BOT_DOCS_GUIDE[bot.key].docsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[10px] text-muted-foreground hover:text-brand flex items-center gap-1 font-mono font-latin"
                      >
                        <span>مستندات</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                      {BOT_DOCS_GUIDE[bot.key].helpText}
                    </p>
                    <div className="text-[10px] text-muted-foreground font-mono font-latin">
                      فرمت کلید: {BOT_DOCS_GUIDE[bot.key].keyPrefix}
                    </div>
                  </div>
                )}

                {/* API Key Input */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-foreground block">
                    کلید اختصاصی API:
                  </label>
                  <div className="relative">
                    <input
                      type={form.show_key ? 'text' : 'password'}
                      value={form.api_key}
                      onChange={(e) =>
                        handleFieldChange(bot.key, 'api_key', e.target.value)
                      }
                      placeholder={
                        bot.has_api_key
                          ? `فعال: ${bot.api_key_masked}`
                          : 'کلید API را پیست نمایید'
                      }
                      className="w-full h-9 pr-3 pl-9 text-xs rounded-field border border-border/60 bg-muted/20 text-foreground font-mono font-latin outline-none focus:border-brand"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        handleFieldChange(bot.key, 'show_key', !form.show_key)
                      }
                      className="absolute left-2.5 top-2 text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      {form.show_key ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Base URL Input */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-foreground block">
                    آدرس سرور API:
                  </label>
                  <input
                    type="text"
                    value={form.base_url}
                    onChange={(e) =>
                      handleFieldChange(bot.key, 'base_url', e.target.value)
                    }
                    placeholder="https://..."
                    className="w-full h-9 px-3 text-xs rounded-field border border-border/60 bg-muted/20 text-foreground font-mono font-latin outline-none focus:border-brand"
                  />
                </div>

                {/* Source pricing & routing fields */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-foreground block">
                      ارز تسویه
                    </label>
                    <select
                      value={form.currency || 'USD'}
                      onChange={(e) =>
                        handleFieldChange(bot.key, 'currency', e.target.value)
                      }
                      className="w-full h-9 px-2 text-xs rounded-field border border-border/60 bg-muted/20 text-foreground outline-none focus:border-brand"
                    >
                      <option value="USD">USD</option>
                      <option value="IDR">IDR</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-foreground block">
                      اولویت منبع
                    </label>
                    <input
                      type="number"
                      value={form.priority ?? 100}
                      onChange={(e) =>
                        handleFieldChange(
                          bot.key,
                          'priority',
                          Number(e.target.value),
                        )
                      }
                      className="w-full h-9 px-2 text-xs rounded-field border border-border/60 bg-muted/20 text-foreground font-latin outline-none focus:border-brand"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-foreground block">
                      مارجین پیش‌فرض (%)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={form.margin_percent ?? 25}
                      onChange={(e) =>
                        handleFieldChange(
                          bot.key,
                          'margin_percent',
                          Number(e.target.value),
                        )
                      }
                      className="w-full h-9 px-2 text-xs rounded-field border border-border/60 bg-muted/20 text-foreground font-latin outline-none focus:border-brand"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-foreground block">
                      پروکسی (اختیاری)
                    </label>
                    <input
                      type="text"
                      value={form.proxy_url || ''}
                      onChange={(e) =>
                        handleFieldChange(bot.key, 'proxy_url', e.target.value)
                      }
                      placeholder="socks5://host:port"
                      className="w-full h-9 px-2 text-xs rounded-field border border-border/60 bg-muted/20 text-foreground font-latin outline-none focus:border-brand"
                    />
                  </div>
                </div>

                {/* Enabled Toggle Switch */}
                <div className="flex items-center justify-between p-2.5 rounded-control bg-muted/20 border border-border/40">
                  <span className="text-xs font-bold text-foreground">
                    وضعیت فعال‌سازی ربات:
                  </span>
                  <ToggleSwitch
                    checked={form.enabled}
                    onChange={(val) =>
                      handleFieldChange(bot.key, 'enabled', val)
                    }
                    size="sm"
                  />
                </div>
              </div>

              {/* Action Buttons: Separate Test Connection & Save */}
              <div className="pt-3 border-t border-border/60 flex items-center gap-2">
                <button
                  type="button"
                  disabled={testingKey[bot.key]}
                  onClick={() => handleTestBot(bot.key)}
                  className="flex-1 h-9 px-3 rounded-control border border-border/60 bg-secondary hover:bg-muted text-foreground font-bold text-xs shadow-xs flex items-center justify-center gap-1.5 cursor-pointer duration-motion active:scale-[0.98] disabled:opacity-50"
                  title="استعلام زنده مانده و تست اعتبار کلید وارد شده"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${testingKey[bot.key] ? 'animate-spin text-brand' : ''}`}
                  />
                  <span>
                    {testingKey[bot.key] ? 'در حال تست...' : 'تست اتصال'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={form.saving}
                  onClick={() => handleSaveBot(bot.key)}
                  className="flex-1 h-9 px-3 rounded-control bg-primary hover:bg-primary-hover text-primary-foreground font-black text-xs shadow-control flex items-center justify-center gap-1.5 cursor-pointer duration-motion active:scale-[0.98] disabled:opacity-50"
                >
                  {form.saving ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>در حال ذخیره...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>ذخیره تنظیمات</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Catalog Sync, Alerts, Persisted Products */}
      <div className="bg-card rounded-surface border border-border/80 shadow-surface p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-black text-foreground">
            همگام‌سازی کاتالوگ، هشدارها و محصولات ذخیره‌شده
          </h4>
          <button
            type="button"
            onClick={handleSyncAll}
            disabled={syncingAll}
            className="h-9 px-3 rounded-control bg-primary hover:bg-primary-hover text-primary-foreground text-xs font-black flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${syncingAll ? 'animate-spin' : ''}`}
            />
            <span>همگام‌سازی همه منابع</span>
          </button>
        </div>

        {supplierAlerts.length > 0 && (
          <div className="space-y-2">
            <div className="text-xs font-bold text-rose-500">
              هشدارهای فعال ({supplierAlerts.length})
            </div>
            {supplierAlerts.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between gap-2 p-2.5 rounded-control border border-rose-500/30 bg-rose-500/5 text-xs"
              >
                <div>
                  <span className="font-mono font-latin text-[10px] text-muted-foreground">
                    {a.source_key} · {a.alert_type}
                  </span>
                  <p className="text-foreground">{a.message}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await apiService.resolveSupplierAlert(a.id)
                    setSupplierAlerts((prev) =>
                      prev.filter((x) => x.id !== a.id),
                    )
                  }}
                  className="h-8 px-2 rounded-control border border-border/60 text-[11px] font-bold hover:bg-muted cursor-pointer shrink-0"
                >
                  حل شد
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <label className="text-xs font-bold text-muted-foreground">
            منبع محصولات ذخیره‌شده:
          </label>
          <select
            value={selectedSourceProducts}
            onChange={(e) => loadPersistedProducts(e.target.value)}
            className="h-9 px-2 text-xs rounded-field border border-border/60 bg-muted/20 text-foreground outline-none focus:border-brand"
          >
            {botProviders.map((b) => (
              <option key={b.key} value={b.key}>
                {b.name_fa || b.key}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => loadPersistedProducts(selectedSourceProducts)}
            className="h-9 px-3 rounded-control border border-border/60 bg-secondary text-xs font-bold cursor-pointer"
          >
            بارگذاری مجدد
          </button>
          <button
            type="button"
            onClick={async () => {
              try {
                const res = await apiService.bulkImportSupplierProducts({
                  source_key: selectedSourceProducts,
                })
                notifySuccess(
                  'ورود گروهی انجام شد',
                  `${res?.imported || 0} محصول وارد شد، ${res?.skipped || 0} رد شد`,
                )
                loadPersistedProducts(selectedSourceProducts)
              } catch (err: any) {
                notifyError('خطا در ورود گروهی', err.message)
              }
            }}
            className="h-9 px-3 rounded-control border border-brand/40 bg-brand/10 text-brand text-xs font-bold cursor-pointer"
          >
            ورود گروهی محصولات فعال
          </button>
        </div>

        {supplierProducts.length > 0 && (
          <div className="overflow-x-auto max-h-72 overflow-y-auto border border-border/60 rounded-control">
            <SearchInput
              value={supplierSearch}
              onChange={setTableQuery}
              placeholder="جستجو در جدول"
              debounceMs={300}
            />
            <table className="w-full text-[11px] text-right">
              <thead className="bg-muted/30 text-muted-foreground sticky top-0">
                <tr>
                  <th className="p-2">نام</th>
                  <th className="p-2">ID</th>
                  <th className="p-2">نوع تحویل</th>
                  <th className="p-2">گارانتی</th>
                  <th className="p-2">قابل خرید</th>
                  <th className="p-2">انبار تامین‌کننده</th>
                  <th className="p-2">هزینه USD</th>
                  <th className="p-2">قیمت پیشنهادی</th>
                  <th className="p-2">وضعیت</th>
                </tr>
              </thead>
              <tbody>
                {supplierProductsPage
                  .rows(supplierProductsMatching)
                  .map((sp) => (
                    <tr key={sp.id} className="border-t border-border/40">
                      <td className="p-2 font-bold">{sp.name}</td>
                      <td className="p-2 font-mono font-latin" dir="ltr">
                        {sp.external_id}
                      </td>
                      <td className="p-2">{sp.delivery_kind || '-'}</td>
                      <td className="p-2">{sp.warranty || '-'}</td>
                      <td className="p-2 font-mono font-latin">{sp.stock}</td>
                      <td className="p-2 font-mono font-latin">
                        {sp.shop_stock}
                      </td>
                      <td className="p-2 font-mono font-latin">
                        ${(sp.cost_usd || 0).toFixed(2)}
                      </td>
                      <td className="p-2 font-mono font-latin">
                        {formatToman(sp.price_toman || 0)}
                      </td>
                      <td className="p-2">
                        {sp.is_active ? '🟢 فعال' : '⚪ غیرفعال'}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
            {supplierProductsPage.controls(supplierProductsMatching.length)}
          </div>
        )}
      </div>

      {/* Pricing Rules Panel */}
      <div className="bg-card rounded-surface border border-border/80 shadow-surface p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-black text-foreground">
            قوانین قیمت‌گذاری (مارجین، مارک‌آپ، رند)
          </h4>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-9 gap-2 text-xs">
          <input
            placeholder="نام قانون"
            value={newRule.name}
            onChange={(e) => setNewRule({ ...newRule, name: e.target.value })}
            className="h-9 px-2 rounded-field border border-border/60 bg-muted/20"
          />
          <select
            value={newRule.scope_type}
            onChange={(e) =>
              setNewRule({
                ...newRule,
                scope_type: e.target.value,
                scope_key:
                  e.target.value === 'global' ? '*' : newRule.scope_key,
              })
            }
            className="h-9 px-2 rounded-field border border-border/60 bg-muted/20"
          >
            <option value="global">global</option>
            <option value="source">source</option>
            <option value="group">group</option>
            <option value="product">product</option>
          </select>
          <input
            placeholder="scope_key (aisubs / group / product id)"
            value={newRule.scope_key}
            onChange={(e) =>
              setNewRule({ ...newRule, scope_key: e.target.value })
            }
            className="h-9 px-2 rounded-field border border-border/60 bg-muted/20 font-latin"
          />
          <input
            type="number"
            step="0.1"
            placeholder="margin %"
            value={newRule.margin_percent}
            onChange={(e) =>
              setNewRule({ ...newRule, margin_percent: e.target.value })
            }
            className="h-9 px-2 rounded-field border border-border/60 bg-muted/20 font-latin"
          />
          <input
            type="number"
            placeholder="fixed markup"
            value={newRule.fixed_markup_toman}
            onChange={(e) =>
              setNewRule({ ...newRule, fixed_markup_toman: e.target.value })
            }
            className="h-9 px-2 rounded-field border border-border/60 bg-muted/20 font-latin"
          />
          <input
            type="number"
            placeholder="min price"
            value={newRule.min_price_toman}
            onChange={(e) =>
              setNewRule({ ...newRule, min_price_toman: e.target.value })
            }
            className="h-9 px-2 rounded-field border border-border/60 bg-muted/20 font-latin"
          />
          <input
            type="number"
            placeholder="max price"
            value={newRule.max_price_toman}
            onChange={(e) =>
              setNewRule({ ...newRule, max_price_toman: e.target.value })
            }
            className="h-9 px-2 rounded-field border border-border/60 bg-muted/20 font-latin"
          />
          <input
            type="number"
            placeholder="rounding"
            value={newRule.rounding_step}
            onChange={(e) =>
              setNewRule({ ...newRule, rounding_step: e.target.value })
            }
            className="h-9 px-2 rounded-field border border-border/60 bg-muted/20 font-latin"
          />
          <input
            type="number"
            placeholder="priority"
            value={newRule.priority}
            onChange={(e) =>
              setNewRule({ ...newRule, priority: e.target.value })
            }
            className="h-9 px-2 rounded-field border border-border/60 bg-muted/20 font-latin"
          />
        </div>
        <button
          type="button"
          onClick={handleCreatePricingRule}
          className="h-9 px-4 rounded-control bg-primary hover:bg-primary-hover text-primary-foreground text-xs font-black flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>افزودن قانون قیمت‌گذاری</span>
        </button>
        {pricingRules.length > 0 && (
          <div className="space-y-2">
            {pricingRules.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-control border border-border/60 bg-muted/10 text-xs"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold">{r.name}</span>
                  <span className="font-mono font-latin text-[10px] bg-muted px-1.5 py-0.5 rounded">
                    {r.scope_type}:{r.scope_key}
                  </span>
                  {r.margin_percent != null && (
                    <span className="font-latin">
                      margin {r.margin_percent}%
                    </span>
                  )}
                  {r.fixed_markup_toman != null && r.fixed_markup_toman > 0 && (
                    <span className="font-latin">
                      +{formatToman(r.fixed_markup_toman)}
                    </span>
                  )}
                  {r.min_price_toman != null && r.min_price_toman > 0 && (
                    <span className="font-latin">
                      min {formatToman(r.min_price_toman)}
                    </span>
                  )}
                  {r.max_price_toman != null && r.max_price_toman > 0 && (
                    <span className="font-latin">
                      max {formatToman(r.max_price_toman)}
                    </span>
                  )}
                  {r.rounding_step && (
                    <span className="font-latin">round {r.rounding_step}</span>
                  )}
                  <span className="font-latin text-muted-foreground">
                    P{r.priority}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeletePricingRule(r.id)}
                  className="text-rose-500 hover:text-rose-400 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Profit / Topup / Source bindings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-card rounded-surface border border-border/80 shadow-surface p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-black">گزارش سود و هزینه</h4>
            <select
              value={profitGroupBy}
              onChange={(e) => loadProfit(e.target.value)}
              className="h-8 px-2 text-[11px] rounded-field border border-border/60 bg-muted/20"
            >
              <option value="source">بر اساس منبع</option>
              <option value="product">بر اساس محصول</option>
              <option value="day">بر اساس روز</option>
            </select>
          </div>
          {profitReport && (
            <>
              <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                <div className="p-2 rounded-control bg-muted/20">
                  <div className="text-muted-foreground">فروش</div>
                  <div className="font-bold font-latin">
                    {formatToman(profitReport.total_revenue_toman || 0)}
                  </div>
                </div>
                <div className="p-2 rounded-control bg-muted/20">
                  <div className="text-muted-foreground">هزینه</div>
                  <div className="font-bold font-latin">
                    {formatToman(profitReport.total_cost_toman || 0)}
                  </div>
                </div>
                <div className="p-2 rounded-control bg-emerald-500/10">
                  <div className="text-muted-foreground">سود</div>
                  <div className="font-bold font-latin text-emerald-500">
                    {formatToman(profitReport.total_profit_toman || 0)}
                  </div>
                </div>
              </div>
              <div className="max-h-40 overflow-y-auto space-y-1 text-[11px]">
                {(profitReport.items || []).slice(0, 20).map((it: any) => (
                  <div
                    key={it.group_key}
                    className="flex items-center justify-between p-1.5 border-b border-border/40"
                  >
                    <span className="font-mono font-latin">
                      {it.group_key || '-'}
                    </span>
                    <span className="font-latin">
                      {formatToman(it.profit_toman)} (
                      {Number(it.margin_percent || 0).toFixed(1)}%)
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="bg-card rounded-surface border border-border/80 shadow-surface p-4 space-y-3">
          <h4 className="text-xs font-black">
            دفتر شارژ تامین‌کننده ({selectedSourceProducts})
          </h4>
          <div className="grid grid-cols-3 gap-2">
            <select
              value={topupForm.currency}
              onChange={(e) =>
                setTopupForm({ ...topupForm, currency: e.target.value })
              }
              className="h-9 px-2 text-xs rounded-field border border-border/60 bg-muted/20"
            >
              <option value="USD">USD</option>
              <option value="IDR">IDR</option>
            </select>
            <input
              type="number"
              placeholder="مبلغ"
              value={topupForm.amount}
              onChange={(e) =>
                setTopupForm({ ...topupForm, amount: e.target.value })
              }
              className="h-9 px-2 text-xs rounded-field border border-border/60 bg-muted/20 font-latin"
            />
            <input
              placeholder="توضیح"
              value={topupForm.note}
              onChange={(e) =>
                setTopupForm({ ...topupForm, note: e.target.value })
              }
              className="h-9 px-2 text-xs rounded-field border border-border/60 bg-muted/20"
            />
          </div>
          <button
            type="button"
            onClick={handleTopup}
            className="h-8 px-3 rounded-control bg-primary text-primary-foreground text-[11px] font-black cursor-pointer"
          >
            ثبت شارژ
          </button>
          <div className="max-h-32 overflow-y-auto space-y-1 text-[11px]">
            {topups.slice(0, 20).map((t: any) => (
              <div
                key={t.id}
                className="flex justify-between p-1.5 border-b border-border/40"
              >
                <span className="font-latin">
                  {t.currency} {t.amount}
                </span>
                <span className="text-muted-foreground">
                  {t.created_by || '-'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-card rounded-surface border border-border/80 shadow-surface p-4 space-y-3">
          <h4 className="text-xs font-black">
            منبع جایگزین برای محصول (Multi-source)
          </h4>
          <div className="space-y-2">
            <input
              placeholder="Product UUID"
              value={bindingForm.product_id}
              onChange={(e) =>
                setBindingForm({ ...bindingForm, product_id: e.target.value })
              }
              className="w-full h-9 px-2 text-xs rounded-field border border-border/60 bg-muted/20 font-latin"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={bindingForm.source_key}
                onChange={(e) =>
                  setBindingForm({ ...bindingForm, source_key: e.target.value })
                }
                className="h-9 px-2 text-xs rounded-field border border-border/60 bg-muted/20"
              >
                {botProviders.map((b) => (
                  <option key={b.key} value={b.key}>
                    {b.key}
                  </option>
                ))}
              </select>
              <input
                type="number"
                placeholder="priority"
                value={bindingForm.priority}
                onChange={(e) =>
                  setBindingForm({ ...bindingForm, priority: e.target.value })
                }
                className="h-9 px-2 text-xs rounded-field border border-border/60 bg-muted/20 font-latin"
              />
            </div>
            <input
              placeholder="External product ID (e.g. gemini-pro-18m)"
              value={bindingForm.external_id}
              onChange={(e) =>
                setBindingForm({ ...bindingForm, external_id: e.target.value })
              }
              className="w-full h-9 px-2 text-xs rounded-field border border-border/60 bg-muted/20 font-latin"
            />
            <button
              type="button"
              onClick={handleBindingSave}
              className="h-8 px-3 rounded-control bg-primary text-primary-foreground text-[11px] font-black cursor-pointer"
            >
              ذخیره منبع محصول
            </button>
          </div>
        </div>
      </div>

      {/* Add Custom Bot Modal */}
      {isAddModalOpen &&
        createPortal(
          <div className="admin-overlay fixed inset-0 z-[250] w-screen h-screen min-h-screen flex items-center justify-center p-3 sm:p-5 overflow-y-auto bg-background/85 backdrop-blur-md animate-in fade-in duration-200">
            <div
              dir="rtl"
              className="relative w-full max-w-lg bg-card rounded-surface border border-border/80 shadow-surface overflow-hidden flex flex-col my-auto text-foreground animate-in zoom-in-95 duration-200"
            >
              <div className="p-4 sm:p-5 border-b border-border/60 flex items-center justify-between bg-muted/20">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-control bg-primary text-primary-foreground flex items-center justify-center font-bold">
                    <Plus className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-foreground">
                      افزودن ربات یا تامین‌کننده جدید
                    </h4>
                    <p className="text-[11px] text-muted-foreground">
                      ثبت کلید اتصال و آدرس سرور جهت استفاده در تحویل خودکار
                    </p>
                  </div>
                </div>

                <ModalCloseButton onClick={() => setIsAddModalOpen(false)} />
              </div>

              <form
                onSubmit={handleAddCustomBot}
                className="p-4 sm:p-6 space-y-4 text-right text-xs"
              >
                <div className="space-y-1.5">
                  <label className="font-bold text-foreground block">
                    شناسه انگلیسی یکتا (Unique Key){' '}
                    <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={newBotKey}
                    onChange={(e) => setNewBotKey(e.target.value)}
                    placeholder="مثال: my_bot یا telegram_reseller"
                    className="w-full h-10 px-3 rounded-field border border-border/60 bg-muted/20 text-foreground font-mono font-latin outline-none focus:border-brand"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-foreground block">
                    نام نمایشی ربات <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={newBotName}
                    onChange={(e) => setNewBotName(e.target.value)}
                    placeholder="مثال: My Custom Bot"
                    className="w-full h-10 px-3 rounded-field border border-border/60 bg-muted/20 text-foreground outline-none focus:border-brand"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-foreground block">
                    آدرس سرور API (Base URL){' '}
                    <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={newBotBaseURL}
                    onChange={(e) => setNewBotBaseURL(e.target.value)}
                    placeholder="https://api.example.com"
                    className="w-full h-10 px-3 rounded-field border border-border/60 bg-muted/20 text-foreground font-mono font-latin outline-none focus:border-brand"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-foreground block">
                    کلید اختصاصی API (API Key)
                  </label>
                  <input
                    type="text"
                    value={newBotAPIKey}
                    onChange={(e) => setNewBotAPIKey(e.target.value)}
                    placeholder="کلید API در صورت وجود"
                    className="w-full h-10 px-3 rounded-field border border-border/60 bg-muted/20 text-foreground font-mono font-latin outline-none focus:border-brand"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={addingBot}
                    className="w-full h-11 rounded-control bg-primary hover:bg-primary-hover text-primary-foreground font-black text-xs shadow-control flex items-center justify-center gap-2 cursor-pointer duration-motion active:scale-[0.98] disabled:opacity-50"
                  >
                    {addingBot ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>در حال ثبت...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        <span>افزودن و فعال‌سازی ربات</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
