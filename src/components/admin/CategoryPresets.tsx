import type { StoreCategory } from '../../types'

const presets = [
  ['هوش مصنوعی', 'AI Tools', 'ai-tools'],
  ['برنامه‌نویسی', 'Developer Tools', 'developer-tools'],
  ['طراحی و گرافیک', 'Design', 'design'],
  ['فیلم و سریال', 'Streaming', 'streaming'],
  ['موسیقی', 'Music', 'music'],
  ['بازی', 'Gaming', 'gaming'],
  ['شبکه‌های اجتماعی', 'Social Media', 'social-media'],
  ['آموزش', 'Education', 'education'],
  ['فضای ابری', 'Cloud Storage', 'cloud-storage'],
  ['ابزارهای اداری', 'Office Tools', 'office-tools'],
  ['امنیت و حریم خصوصی', 'Security & Privacy', 'security'],
  ['گیفت کارت', 'Gift Cards', 'gift-cards'],
] as const

function normalizeTitle(title: string) {
  return title
    .replace(/ك/g, 'ک')
    .replace(/ي/g, 'ی')
    .replace(/[\s\u200c]+/g, '')
    .toLowerCase()
}

export function categoryConflict(
  categories: StoreCategory[],
  parentId: string,
  title: string,
  slug: string,
) {
  const key = slug.trim().toLowerCase().replace(/\s+/g, '-')
  const name = normalizeTitle(title)
  for (const root of categories) {
    if (
      [root, ...(root.children ?? [])].some(
        (cat) => cat.slug.trim().toLowerCase() === key,
      )
    )
      return 'این شناسه قبلاً برای دسته دیگری ثبت شده است.'
    const siblings = !parentId
      ? [root]
      : root.id === parentId
        ? (root.children ?? [])
        : []
    if (siblings.some((cat) => normalizeTitle(cat.title_fa) === name))
      return 'دسته‌ای با این عنوان در همین سطح وجود دارد.'
  }
}

export function CategoryPresets({
  categories,
  parentId,
  slug,
  onSelect,
}: {
  categories: StoreCategory[]
  parentId: string
  slug: string
  onSelect: (title: string, english: string, slug: string) => void
}) {
  return (
    <fieldset className="space-y-2 min-w-0">
      <legend className="font-bold">ساخت سریع دسته‌بندی</legend>
      <p className="text-muted-foreground leading-5">
        با انتخاب یک پیشنهاد، فرم پر می‌شود. پیش از ثبت می‌توانید آن را تغییر
        دهید.
      </p>
      <div className="flex flex-wrap gap-1.5">
        {presets.map(([fa, en, key]) => {
          const conflict = categoryConflict(categories, parentId, fa, key)
          return (
            <button
              key={key}
              type="button"
              title={conflict ?? en}
              disabled={!!conflict}
              aria-pressed={slug === key}
              onClick={() => onSelect(fa, en, key)}
              className="rounded-control border px-2.5 py-2 text-xs hover:bg-muted aria-pressed:border-primary aria-pressed:bg-primary/10 aria-pressed:text-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {fa}
              {conflict ? ' (موجود)' : ''}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
