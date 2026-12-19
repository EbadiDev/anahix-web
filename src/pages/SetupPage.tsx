import { Check, Copy, Loader2, ShieldCheck } from 'lucide-react'
import type React from 'react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

interface InitResult {
  admin_email: string
  jwt_access_secret: string
  vault_master_key: string
  secrets_file: string
  next_step: string
  secrets_file_warning?: string
}

export const SetupPage: React.FC = () => {
  const [checking, setChecking] = useState(true)
  const [initialized, setInitialized] = useState(false)
  const [initToken, setInitToken] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('مدیر کل آناهیکس')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<InitResult | null>(null)
  const [copied, setCopied] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/v1/init/status')
      .then((r) => r.json())
      .then((j) => {
        setInitialized(Boolean(j?.data?.initialized))
      })
      .catch(() => {})
      .finally(() => setChecking(false))
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/v1/init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          init_token: initToken.trim(),
          email: email.trim(),
          password,
          full_name: fullName.trim(),
        }),
      })
      const json = await res.json()
      if (!res.ok || json.code !== 200) {
        throw new Error(json.msg || 'خطا در راه‌اندازی سامانه')
      }
      setResult(json.data)
    } catch (err: any) {
      setError(err?.message || 'خطا در راه‌اندازی سامانه')
    } finally {
      setLoading(false)
    }
  }

  const copyVal = (key: string, val: string) => {
    navigator.clipboard.writeText(val)
    setCopied(key)
    setTimeout(() => setCopied(null), 1500)
  }

  if (checking) {
    return (
      <div
        dir="rtl"
        className="min-h-screen flex items-center justify-center bg-background"
      >
        <Loader2 className="w-7 h-7 animate-spin text-brand" />
      </div>
    )
  }

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-background text-foreground flex items-center justify-center p-4"
    >
      <div className="w-full max-w-lg bg-card border border-border/80 rounded-surface p-6 shadow-overlay space-y-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-brand" />
          <h1 className="text-lg font-black">راه‌اندازی اولیه Anahix</h1>
        </div>

        {initialized && !result && (
          <div className="space-y-3 text-sm">
            <p className="text-muted-foreground">
              سامانه قبلاً راه‌اندازی شده است. از صفحه ورود با حساب مدیر وارد
              شوید.
            </p>
            <Link
              to="/"
              className="inline-flex h-10 px-4 items-center rounded-control bg-primary text-primary-foreground font-black text-xs"
            >
              رفتن به صفحه ورود
            </Link>
          </div>
        )}

        {!initialized && !result && (
          <form onSubmit={handleSubmit} className="space-y-3">
            <p className="text-xs text-muted-foreground leading-relaxed">
              توکن راه‌اندازی را از لاگ استارت سرور (یا متغیر{' '}
              <code>INIT_TOKEN</code>) بردارید. با این فرم حساب مدیر ساخته می‌شود
              و کلیدهای امنیتی JWT و Vault تولید می‌شوند.
            </p>
            {error && (
              <div className="p-2.5 rounded-control bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-bold">
                {error}
              </div>
            )}
            <input
              value={initToken}
              onChange={(e) => setInitToken(e.target.value)}
              placeholder="Init Token"
              required
              className="w-full h-10 px-3 rounded-field border border-border/60 bg-muted/20 text-xs font-mono"
              dir="ltr"
            />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ایمیل مدیر (مثلاً admin@anahix.ir)"
              required
              className="w-full h-10 px-3 rounded-field border border-border/60 bg-muted/20 text-xs font-latin"
              dir="ltr"
            />
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="نام نمایشی مدیر"
              className="w-full h-10 px-3 rounded-field border border-border/60 bg-muted/20 text-xs"
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="رمز عبور قوی (حداقل ۸ کاراکتر)"
              required
              minLength={8}
              className="w-full h-10 px-3 rounded-field border border-border/60 bg-muted/20 text-xs font-latin"
              dir="ltr"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full h-10 rounded-control bg-primary hover:bg-primary-hover text-primary-foreground font-black text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>ساخت مدیر و تولید کلیدهای امنیتی</span>
            </button>
          </form>
        )}

        {result && (
          <div className="space-y-4 text-xs">
            <div className="p-3 rounded-control bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 font-bold flex items-center gap-2">
              <Check className="w-4 h-4" />
              <span>مدیر {result.admin_email} ساخته شد.</span>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              کلیدهای زیر فقط یک بار نمایش داده می‌شوند. آن‌ها را در متغیرهای
              محیطی پروداکشن قرار دهید (یا فایل
              <code dir="ltr" className="mx-1">
                ANAHIX_SECRETS_FILE
              </code>
              را نگه دارید) و سپس سرور را ری‌استارت کنید.
            </p>
            <div className="space-y-2">
              <div className="p-2.5 rounded-control border border-border/60 bg-muted/20">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold">JWT_ACCESS_SECRET</span>
                  <button
                    type="button"
                    onClick={() => copyVal('jwt', result.jwt_access_secret)}
                    className="text-brand cursor-pointer"
                  >
                    {copied === 'jwt' ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
                <div className="font-mono text-[10px] break-all mt-1" dir="ltr">
                  {result.jwt_access_secret}
                </div>
              </div>
              <div className="p-2.5 rounded-control border border-border/60 bg-muted/20">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold">VAULT_MASTER_KEY</span>
                  <button
                    type="button"
                    onClick={() => copyVal('vault', result.vault_master_key)}
                    className="text-brand cursor-pointer"
                  >
                    {copied === 'vault' ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
                <div className="font-mono text-[10px] break-all mt-1" dir="ltr">
                  {result.vault_master_key}
                </div>
              </div>
              <div className="text-[11px] text-muted-foreground">
                فایل تولیدشده: <code dir="ltr">{result.secrets_file}</code>
                {result.secrets_file_warning && (
                  <div className="text-amber-500 mt-1">
                    هشدار ذخیره فایل: {result.secrets_file_warning}
                  </div>
                )}
              </div>
            </div>
            <Link
              to="/"
              className="inline-flex h-10 px-4 items-center rounded-control bg-primary text-primary-foreground font-black text-xs"
            >
              رفتن به صفحه ورود
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
