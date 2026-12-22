import { Store } from 'lucide-react'
export function SupplierNames({ names }: { names?: string[] | null }) {
  if (!names?.length) return null
  return (
    <div className="flex flex-wrap gap-1.5 items-center text-xs leading-5">
      <span className="flex items-center gap-1.5 text-muted-foreground">
        <Store className="size-4" />
        تأمین‌کننده{names.length > 1 ? '‌ها' : ''}
      </span>
      {names.map((name) => (
        <bdi
          key={name}
          className="rounded-control border bg-secondary px-2 py-1 font-semibold"
        >
          {name}
        </bdi>
      ))}
    </div>
  )
}
