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
    <div data-glass="toolbar" className="workspace-heading mb-5">
      <div className="flex items-start sm:items-center gap-3.5 min-w-0">
        <div className="heading-icon">
          <Icon aria-hidden="true" className="size-5" />
        </div>
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h1>{title}</h1>
            {badgeText && (
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-control border ${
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

      {actions && <div className="heading-actions">{actions}</div>}
    </div>
  )
}
