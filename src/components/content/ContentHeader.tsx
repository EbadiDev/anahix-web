import { Link } from 'react-router-dom'
import { SearchInput } from '../vibefarsi/SearchInput'
export function ContentHeader({
  section,
  value,
  onChange,
  reset,
  filtered,
}: {
  section: 'blog' | 'help'
  value: string
  onChange: (v: string) => void
  reset: () => void
  filtered: boolean
}) {
  const blog = section === 'blog'
  return (
    <header className="border-b bg-card">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-9 grid md:grid-cols-2 items-center gap-5">
        <div className="space-y-2">
          <Link
            to={blog ? '/help' : '/blog'}
            className="text-xs text-muted-foreground hover:underline"
          >
            {blog ? 'رفتن به پایگاه دانش' : 'رفتن به وبلاگ و آموزش‌ها'} ←
          </Link>
          <h1 className="text-2xl sm:text-3xl font-black leading-relaxed">
            {blog ? 'وبلاگ و آموزش‌ها' : 'پایگاه دانش'}
          </h1>
          <p className="text-sm leading-7 text-muted-foreground">
            {blog
              ? 'مقاله‌ها و آموزش‌ها را بر اساس موضوع پیدا کنید.'
              : 'برای پیدا کردن راهنما، نام سرویس یا متن خطا را جستجو کنید.'}
          </p>
        </div>
        <div className="space-y-2">
          <SearchInput
            value={value}
            onChange={onChange}
            ariaLabel={blog ? 'جستجوی مقاله' : 'جستجوی راهنما'}
            placeholder={
              blog
                ? 'جستجو در مقاله‌ها و آموزش‌ها'
                : 'نام سرویس یا متن خطا را بنویسید'
            }
            debounceMs={300}
            inputClassName="!h-12 !text-sm"
          />
          {filtered && (
            <button
              type="button"
              className="text-xs underline underline-offset-4 py-2"
              onClick={reset}
            >
              پاک کردن جستجو و فیلترها
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
