import { AlertCircle, CheckCircle2, UploadCloud } from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  subscribeUploadProgress,
  type UploadProgressItem,
} from '../../lib/uploadProgress'
import { toPersianDigits } from '../../utils/formatters'

export function UploadProgressIndicator() {
  const [items, setItems] = useState<UploadProgressItem[]>([])

  useEffect(() => subscribeUploadProgress(setItems), [])

  if (!items.length) return null

  return (
    <div
      dir="rtl"
      className="fixed bottom-4 left-4 z-[2147483646] flex flex-col gap-2 w-[min(22rem,calc(100%-2rem))] pointer-events-none"
    >
      {items.map((item) => (
        <div
          key={item.id}
          className="pointer-events-auto rounded-surface border border-border/70 bg-card/95 backdrop-blur p-3 shadow-surface space-y-2"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-foreground">
            {item.status === 'uploading' && (
              <UploadCloud className="w-4 h-4 text-brand shrink-0" />
            )}
            {item.status === 'done' && (
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            )}
            {item.status === 'error' && (
              <AlertCircle className="w-4 h-4 text-destructive shrink-0" />
            )}
            <span className="truncate">{item.fileName}</span>
            <span className="mr-auto font-latin text-[11px] tabular-nums text-muted-foreground">
              {toPersianDigits(Math.round(item.percent))}٪
            </span>
          </div>
          <div
            className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-label="درصد آپلود فایل"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(item.percent)}
          >
            <div
              className={`h-full rounded-full transition-[width] duration-200 ${
                item.status === 'error'
                  ? 'bg-destructive'
                  : item.status === 'done'
                    ? 'bg-emerald-500'
                    : 'bg-brand'
              }`}
              style={{ width: `${Math.max(4, item.percent)}%` }}
            />
          </div>
          {item.status === 'error' && item.error && (
            <p className="text-[11px] leading-relaxed text-destructive">
              {item.error}
            </p>
          )}
          {item.status === 'uploading' && (
            <p className="text-[11px] text-muted-foreground">
              در حال آپلود فایل به سرور…
            </p>
          )}
        </div>
      ))}
    </div>
  )
}
