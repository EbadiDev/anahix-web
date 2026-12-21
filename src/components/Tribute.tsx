import type { ReactNode } from 'react'

const copy: Record<'footer' | 'profile' | 'receipt', ReactNode> = {
  footer: (
    <>
      ساخته‌شده با مهر توسط <strong>تیم آناهیکس</strong>
    </>
  ),
  profile: <>برای کسی که دنیا را کمی صورتی‌تر کرد 🤍</>,
  receipt: <>از خریدتان ممنونیم</>,
}
export function Tribute({ placement }: { placement: keyof typeof copy }) {
  return (
    <p className="tribute" data-placement={placement}>
      <span>{copy[placement]}</span>
      <span className="tribute-bow" aria-hidden="true">
        🎀
      </span>
    </p>
  )
}
