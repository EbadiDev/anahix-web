import type { ReactNode } from 'react'

export function Tribute({
  placement,
  brand,
}: {
  placement: 'footer' | 'profile' | 'receipt'
  brand?: string
}) {
  const copy: Record<typeof placement, ReactNode> = {
    footer: (
      <>
        ساخته‌شده با مهر توسط <strong>تیم {brand}</strong>
      </>
    ),
    profile: <>برای کسی که دنیا را کمی صورتی‌تر کرد 🤍</>,
    receipt: <>از خریدتان ممنونیم</>,
  }

  return (
    <p className="tribute" data-placement={placement}>
      <span>{copy[placement]}</span>
      <span className="tribute-bow" aria-hidden="true">
        🎀
      </span>
    </p>
  )
}
