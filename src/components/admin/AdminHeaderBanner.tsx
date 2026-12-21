import type React from 'react'

interface AdminHeaderBannerProps {
  icon: React.ElementType
  title: string
  subtitle: string
  badgeText?: string
  badgeVariant?: 'brand' | 'success' | 'warning'
  actions?: React.ReactNode
}

export const AdminHeaderBanner: React.FC<AdminHeaderBannerProps> = ({
  icon: Icon,
  title,
  subtitle,
  badgeText,
  badgeVariant = 'brand',
  actions,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 mb-5 min-w-0">
      <div className="flex items-start sm:items-center gap-3.5 min-w-0">
        <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-control bg-secondary text-foreground border border-border/60 flex items-center justify-center shrink-0 shadow-control">
          <Icon className="w-5 h-5 text-foreground" />
        </div>
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
              {title}
            </h1>
            {badgeText && (
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-control border ${
                  badgeVariant === 'success'
                    ? 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border-emerald-500/20'
                    : badgeVariant === 'warning'
                      ? 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                      : 'bg-brand/10 text-foreground border border-brand/20'
                }`}
              >
                {badgeText}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {subtitle}
          </p>
        </div>
      </div>

      {actions && (
        <div className="flex items-center gap-2 max-w-full flex-wrap min-w-0">
          {actions}
        </div>
      )}
    </div>
  )
}
