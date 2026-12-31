import {
  BriefcaseBusiness,
  Check,
  Clapperboard,
  Cloud,
  CodeXml,
  Gamepad2,
  Gift,
  GraduationCap,
  MessagesSquare,
  Music,
  Palette,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import type { StoreCategory } from '../../types'

export const categoryPresets = [
  {
    title: 'هوش مصنوعی',
    english: 'AI Tools',
    slug: 'ai-tools',
    description:
      'ابزارهای هوش مصنوعی برای تولید متن، تصویر و ویدیو و تحلیل داده‌ها.',
    icon: Sparkles,
  },
  {
    title: 'برنامه‌نویسی',
    english: 'Developer Tools',
    slug: 'developer-tools',
    description:
      'ابزارهای توسعه نرم‌افزار، ویرایشگرهای کد و دستیارهای برنامه‌نویسی.',
    icon: CodeXml,
  },
  {
    title: 'طراحی و گرافیک',
    english: 'Design',
    slug: 'design',
    description:
      'ابزارهای طراحی رابط کاربری، ویرایش عکس و ساخت محتوای گرافیکی.',
    icon: Palette,
  },
  {
    title: 'فیلم و سریال',
    english: 'Streaming',
    slug: 'streaming',
    description: 'اشتراک سرویس‌های پخش فیلم، سریال و مستند.',
    icon: Clapperboard,
  },
  {
    title: 'موسیقی',
    english: 'Music',
    slug: 'music',
    description: 'اشتراک سرویس‌های پخش موسیقی و پادکست.',
    icon: Music,
  },
  {
    title: 'بازی',
    english: 'Gaming',
    slug: 'gaming',
    description: 'اشتراک بازی‌های آنلاین، سرویس‌های کنسول و محتوای جانبی بازی‌ها.',
    icon: Gamepad2,
  },
  {
    title: 'شبکه‌های اجتماعی',
    english: 'Social Media',
    slug: 'social-media',
    description:
      'امکانات اشتراکی پیام‌رسان‌ها و ابزارهای مدیریت شبکه‌های اجتماعی.',
    icon: MessagesSquare,
  },
  {
    title: 'آموزش',
    english: 'Education',
    slug: 'education',
    description:
      'دوره‌های آنلاین و اشتراک پلتفرم‌های یادگیری زبان و مهارت‌های تخصصی.',
    icon: GraduationCap,
  },
  {
    title: 'فضای ابری',
    english: 'Cloud Storage',
    slug: 'cloud-storage',
    description:
      'فضای ذخیره‌سازی آنلاین برای نگهداری، پشتیبان‌گیری و اشتراک‌گذاری فایل‌ها.',
    icon: Cloud,
  },
  {
    title: 'ابزارهای اداری',
    english: 'Office Tools',
    slug: 'office-tools',
    description:
      'نرم‌افزارهای اداری برای تهیه اسناد، مدیریت پروژه و همکاری تیمی.',
    icon: BriefcaseBusiness,
  },
  {
    title: 'امنیت و حریم خصوصی',
    english: 'Security & Privacy',
    slug: 'security',
    description: 'ابزارهای محافظت از حساب‌ها، مدیریت رمز عبور و حفظ حریم خصوصی.',
    icon: ShieldCheck,
  },
  {
    title: 'گیفت کارت',
    english: 'Gift Cards',
    slug: 'gift-cards',
    description: 'کارت‌های هدیه و کدهای شارژ برای خرید از فروشگاه‌های دیجیتال.',
    icon: Gift,
  },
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
  onSelect: (preset: (typeof categoryPresets)[number]) => void
}) {
  return (
    <fieldset className="space-y-2 min-w-0">
      <legend className="font-bold">ساخت سریع دسته‌بندی</legend>
      <p className="text-muted-foreground leading-5">
        یک گزینه را انتخاب کنید و پیش از ثبت، عنوان، شناسه و توضیحات را ویرایش
        کنید.
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {categoryPresets.map((preset) => {
          const { title, slug: key, description, icon: Icon } = preset
          const conflict = categoryConflict(categories, parentId, title, key)
          const selected = !conflict && slug === key
          return (
            <button
              key={key}
              type="button"
              title={conflict ?? description}
              disabled={!!conflict}
              aria-pressed={selected}
              onClick={() => onSelect(preset)}
              className="flex min-h-11 min-w-0 items-center gap-2 rounded-control border border-border bg-background/60 px-2 py-2 text-right text-xs font-semibold leading-5 transition-colors enabled:hover:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary aria-pressed:border-primary aria-pressed:bg-primary/10 aria-pressed:text-primary disabled:bg-muted/60 disabled:text-muted-foreground disabled:cursor-not-allowed"
            >
              {selected ? (
                <Check aria-hidden className="size-4 shrink-0" />
              ) : (
                <Icon aria-hidden className="size-4 shrink-0" />
              )}
              <span className="min-w-0 [overflow-wrap:anywhere]">
                {title}
                {conflict ? ' (موجود)' : ''}
              </span>
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
