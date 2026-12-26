import {
  BookOpen,
  Check,
  Clock,
  Copy,
  Eye,
  Heart,
  LifeBuoy,
  ListOrdered,
  MessageSquare,
  Send,
  Share2,
  ShoppingCart,
  Tag,
  Zap,
} from 'lucide-react'
import type React from 'react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AuthModal } from '../components/AuthModal'
import { CartDrawer } from '../components/CartDrawer'
import { MarkdownRenderer } from '../components/content/MarkdownRenderer'
import { EditorialImage } from '../components/EditorialImage'
import { Header } from '../components/Header'
import { LikeButton } from '../components/vibefarsi/LikeButton'
import { useNotification } from '../components/vibefarsi/NotificationContext'
import { writeMetadata } from '../lib/seo'
import { api } from '../services/api'
import type { ArticleDetail } from '../types'
import { getSiteBrandName, useSupportLink } from '../utils/brand'
import { formatNumber, formatToman, toPersianDigits } from '../utils/formatters'
import { isItemFavorited, toggleItemFavorite } from '../utils/wishlist'

export const BlogDetailPage: React.FC = () => {
  const supportLink = useSupportLink()
  const { slug } = useParams<{ slug: string }>()
  const [retry, setRetry] = useState(0)
  const { success: notifySuccess, info: notifyInfo } = useNotification()

  const [article, setArticle] = useState<ArticleDetail | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isCopied, setIsCopied] = useState(false)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isFavorite, setIsFavorite] = useState(false)

  useEffect(() => {
    if (article) {
      setIsFavorite(isItemFavorited('article', String(article.slug || slug)))
    }
  }, [article, slug])

  const handleToggleWishlist = async () => {
    if (!article) return
    const res = await toggleItemFavorite({
      target_type: 'article',
      target_id: String(article.slug || slug),
      title: article.title,
      image_url: article.cover_image,
    })
    setIsFavorite(res.is_favorite)
    if (res.is_favorite) {
      notifySuccess(
        'علاقه‌مندی‌ها',
        `«${article.title}» به لیست علاقه‌مندی‌ها اضافه شد.`,
      )
    } else {
      notifyInfo(
        'علاقه‌مندی‌ها',
        `«${article.title}» از لیست علاقه‌مندی‌ها حذف شد.`,
      )
    }
  }
  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const { warning } = useNotification()

  // Comment submission form
  const [commentName, setCommentName] = useState('')
  const [commentEmail, setCommentEmail] = useState('')
  const [commentText, setCommentText] = useState('')
  const [commentSubmitting, setCommentSubmitting] = useState(false)
  const [commentSuccess, setCommentSuccess] = useState(false)
  const [siteLogoUrl, setSiteLogoUrl] = useState<string>('')

  useEffect(() => {
    api
      .getThemeSettings()
      .then((st) => {
        if (st?.site_logo_url) setSiteLogoUrl(st.site_logo_url)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!slug) return
    let active = true
    setIsLoading(true)
    api
      .getArticleDetail(slug)
      .then((data) => {
        if (!active) return
        setArticle(
          typeof data?.title === 'string' && data.title.trim() ? data : null,
        )
        // Set SEO Meta Title and Description
        writeMetadata({
          title:
            data.meta_title || [data.title, getSiteBrandName()].join(' | '),
          description: data.meta_description || data.excerpt || data.title,
          type: 'article',
          canonical: data.canonical_url,
          image: data.cover_image,
          schema: {
            '@type': 'Article',
            headline: data.title,
            datePublished: data.published_at,
            dateModified: data.updated_at,
          },
        })
      })
      .catch((err) => {
        if (!active) return
        console.error(err)
        setArticle(null)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [slug, retry])

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href)
    setIsCopied(true)
    setTimeout(() => setIsCopied(false), 2500)
  }

  const handleTOCClick = (e: React.MouseEvent, id: string) => {
    e.preventDefault()
    const target = document.getElementById(id)
    if (target) {
      const headerOffset = 95
      const elementPosition = target.getBoundingClientRect().top
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      })
    }
  }

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!slug || !commentName.trim() || !commentText.trim()) return

    if (!api.isCustomerLoggedIn()) {
      warning(
        'نیاز به ورود به حساب کاربری',
        'برای ارسال دیدگاه یا پرسش درباره این مقاله، لطفاً ابتدا وارد حساب کاربری خود شوید یا ثبت‌نام کنید.',
      )
      setIsAuthOpen(true)
      return
    }

    setCommentSubmitting(true)
    try {
      await api.submitArticleComment(slug, {
        author_name: commentName.trim(),
        email: commentEmail.trim() || undefined,
        content: commentText.trim(),
      })
      setCommentSuccess(true)
      setCommentText('')
      setTimeout(() => setCommentSuccess(false), 6000)
    } catch (err) {
      console.error(err)
    } finally {
      setCommentSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col font-sans dir-rtl">
        <Header onOpenCart={() => setIsCartOpen(true)} />
        <div className="max-w-4xl mx-auto px-4 py-16 w-full space-y-6 animate-pulse">
          <div className="h-6 bg-muted rounded-md w-1/4" />
          <div className="h-10 bg-muted rounded-md w-3/4" />
          <div className="h-72 bg-muted rounded-2xl" />
          <div className="space-y-3">
            <div className="h-4 bg-muted rounded w-full" />
            <div className="h-4 bg-muted rounded w-5/6" />
            <div className="h-4 bg-muted rounded w-4/6" />
          </div>
        </div>
      </div>
    )
  }

  if (!article)
    return (
      <main className="max-w-lg mx-auto my-16 p-6 rounded-surface border border-border bg-card text-center">
        <h1 className="font-bold" role="alert">
          نمایش این مقاله ممکن نیست
        </h1>
        <p className="text-sm text-muted-foreground mt-3">
          ممکن است نشانی تغییر کرده باشد یا دریافت محتوا انجام نشده باشد.
        </p>
        <div className="flex flex-wrap justify-center gap-4 items-center mt-6 text-sm">
          <button
            type="button"
            className="px-4 py-3 rounded-control bg-primary text-primary-foreground"
            onClick={() => setRetry((n) => n + 1)}
          >
            تلاش دوباره
          </button>
          <Link to="/blog">بازگشت به فهرست</Link>
        </div>
      </main>
    )

  const shareUrl = encodeURIComponent(window.location.href)
  const shareTitle = encodeURIComponent(article.title)

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans dir-rtl">
      <Header onOpenCart={() => setIsCartOpen(true)} />
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

      <main className="flex-1 pb-20 [overflow-wrap:anywhere]">
        {/* Framed Article Container (Breadcrumb + Header + Content) */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
          {/* Vibe Farsi Breadcrumb Navigation */}
          {/* Vibe Farsi Breadcrumb Navigation matching Screenshot 1 & HelpDetailPage */}
          <nav
            aria-label="Breadcrumb"
            className="text-xs text-muted-foreground flex items-center gap-2 flex-wrap"
          >
            <Link to="/" className="hover:text-foreground transition-colors">
              خانه
            </Link>
            <span className="opacity-40">/</span>
            <Link
              to="/blog"
              className="hover:text-foreground transition-colors"
            >
              وبلاگ
            </Link>
            <span className="opacity-40">/</span>
            <Link
              to={`/blog?category=${article.category_slug}`}
              className="hover:text-foreground transition-colors"
            >
              {article.category_name}
            </Link>
            <span className="opacity-40">/</span>
            <span className="text-brand font-bold truncate max-w-xs sm:max-w-md">
              {article.title}
            </span>
          </nav>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-control media-ink text-white border border-white/20 text-xs font-black shadow-control flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-brand" />
                <span>{article.category_name}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-control bg-muted/40 border border-border/60 text-[11px] font-bold text-muted-foreground">
                <Clock className="h-3.5 w-3.5 text-brand" />
                <span>
                  زمان مطالعه: {toPersianDigits(article.reading_time_minutes)}{' '}
                  دقیقه
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-control bg-muted/40 border border-border/60 text-[11px] font-bold text-muted-foreground">
                <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="font-sans">
                  {formatNumber(article.view_count || 0)} بازدید
                </span>
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-foreground leading-relaxed text-balance">
              {article.title}
            </h1>

            {article.excerpt && (
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed bg-muted/20 p-4 rounded-surface border border-border/60">
                {article.excerpt}
              </p>
            )}

            {/* Author & Share Bar (Clean without harsh border-y) */}
            <div className="flex flex-wrap items-center justify-between gap-4 py-2">
              <div className="flex items-center gap-3">
                {article.author_avatar ? (
                  <img
                    src={article.author_avatar}
                    alt={article.author_name || 'تیم تحریریه'}
                    className="w-10 h-10 rounded-full object-cover border border-border shadow-xs"
                  />
                ) : siteLogoUrl ? (
                  <img
                    src={siteLogoUrl}
                    alt={`لوگوی ${getSiteBrandName()}`}
                    className="w-10 h-10 rounded-full object-contain p-1 border border-border/80 bg-muted/20 shadow-xs"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                    {(article.author_name || 'ت')[0]}
                  </div>
                )}
                <div>
                  <span className="text-xs sm:text-sm font-bold text-foreground block">
                    {article.author_name || 'تیم تحریریه'}
                  </span>
                  <span className="text-[11px] text-muted-foreground block">
                    {article.author_role}
                  </span>
                </div>
              </div>

              {/* Share & Like & Wishlist buttons in Header */}
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={handleToggleWishlist}
                  className={`h-9 px-3.5 rounded-control border text-xs font-bold transition-all flex items-center gap-1.5 duration-motion active:scale-[0.98] cursor-pointer shadow-control ${
                    isFavorite
                      ? 'border-rose-500/50 bg-rose-500/10 text-rose-500 font-black'
                      : 'border-border/60 bg-secondary/80 hover:bg-muted text-foreground'
                  }`}
                >
                  <Heart
                    className={`h-4 w-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`}
                  />
                  <span>
                    {isFavorite
                      ? 'نشان‌شده در علاقه‌مندی‌ها'
                      : 'افزودن به علاقه‌مندی‌ها'}
                  </span>
                </button>
                <LikeButton
                  slug={article.slug}
                  initialCount={article.like_count || 0}
                />
                <a
                  href={`https://t.me/share/url?url=${shareUrl}&text=${shareTitle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-xl border border-border bg-card hover:bg-muted text-muted-foreground hover:text-primary transition-colors"
                  title="اشتراک‌گذاری در تلگرام"
                >
                  <Share2 className="h-4 w-4" />
                </a>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border bg-card hover:bg-muted text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
                >
                  {isCopied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                      <span className="text-emerald-500">کپی شد</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>کپی لینک</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Featured Cover Image */}
          {article.cover_image && (
            <div className="rounded-surface overflow-hidden border border-border shadow-surface aspect-[40/21] bg-muted">
              <EditorialImage
                width={1200}
                height={630}
                decoding="async"
                src={article.cover_image}
                alt={article.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </div>

        {/* Content Layout with Sticky TOC Sidebar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Main Article Body */}
            <div className="lg:col-span-8 space-y-6">
              {/* Table of Contents for Mobile View */}
              {article.table_of_contents &&
                article.table_of_contents.length > 0 && (
                  <div className="lg:hidden bg-card border border-border/60 rounded-control p-4 shadow-control space-y-2">
                    <h3 className="font-bold text-xs text-foreground flex items-center gap-2">
                      <ListOrdered className="h-4 w-4 text-primary" />
                      فهرست دسترسی سریع به بخش‌ها
                    </h3>
                    <ul className="space-y-1.5 pr-2">
                      {article.table_of_contents.map((item) => (
                        <li key={item.id}>
                          <a
                            href={`#${item.id}`}
                            onClick={(e) => handleTOCClick(e, item.id)}
                            className={`text-xs text-muted-foreground hover:text-brand transition-colors block cursor-pointer ${
                              item.level === 3
                                ? 'pr-3 opacity-80'
                                : 'font-medium'
                            }`}
                          >
                            {item.text}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

              {/* Rich Markdown Render - Clean Graphite Container Without Awkward Top Margin */}
              <div className="bg-card border border-border/60 rounded-surface p-5 sm:p-7 shadow-surface">
                <div
                  data-glass="reading"
                  className="max-w-[75ch] mx-auto leading-8 [&_img]:rounded-surface [&_pre]:overflow-auto"
                >
                  <MarkdownRenderer content={article.content} />
                </div>
              </div>

              {/* Tags Section */}
              {article.tags && article.tags.length > 0 && (
                <div className="bg-card border border-border rounded-2xl p-4 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5 pl-2">
                    <Tag className="h-3.5 w-3.5 text-primary" />
                    برچسب‌ها:
                  </span>
                  {article.tags.map((t) => (
                    <Link
                      key={`article-tag-${t}`}
                      to={`/blog?tag=${encodeURIComponent(t)}`}
                      className="px-3 py-1 rounded-xl bg-muted hover:bg-muted/80 text-xs font-medium text-foreground transition-colors border border-border/60"
                    >
                      #{t}
                    </Link>
                  ))}
                </div>
              )}

              {/* Interactive Like & Rating Box at end of article */}
              <div className="rounded-surface border border-border/40 bg-card p-5 sm:p-6 shadow-surface flex flex-col sm:flex-row items-center justify-between gap-4 text-right">
                <div className="space-y-1">
                  <h4 className="text-sm font-black text-foreground">
                    آیا این مقاله و آموزش برای شما مفید بود؟
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    با پسندیدن این مطلب به ارتقای محتوای آموزشی{' '}
                    {getSiteBrandName()} کمک می‌کنید.
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <LikeButton
                    slug={article.slug}
                    initialCount={article.like_count || 0}
                  />
                </div>
              </div>

              {/* Store Integration CTA Box (Related Product) - Graphite Standard matching Screenshot 3 */}
              {article.related_product_title && (
                <div className="rounded-surface border border-border/60 bg-card p-6 sm:p-7 shadow-surface flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative overflow-hidden">
                  <div className="space-y-2 text-right flex-1 min-w-0">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-control bg-brand/10 text-brand border border-brand/20 text-[11px] font-bold">
                      <Zap className="h-3.5 w-3.5" />
                      <span>سرویس مرتبط با این مقاله</span>
                    </div>
                    <h3 className="text-base sm:text-xl font-black text-foreground">
                      {article.related_product_title}
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      مشخصات، قیمت و شرایط تحویل را در صفحهٔ محصول بررسی کنید.
                    </p>
                    {article.related_product_price &&
                      article.related_product_price > 0 && (
                        <div className="text-sm font-black text-foreground font-sans pt-1">
                          قیمت: {formatToman(article.related_product_price)}{' '}
                          <span className="text-xs font-normal text-muted-foreground font-sans">
                            تومان
                          </span>
                        </div>
                      )}
                  </div>

                  <div className="shrink-0 flex items-center gap-2">
                    <Link
                      to={
                        article.related_product_slug
                          ? `/products/${article.related_product_slug}`
                          : '/'
                      }
                      className="h-10 px-5 rounded-control bg-primary hover:bg-primary-hover text-primary-foreground font-black text-xs duration-motion ease-motion active:scale-[0.98] shadow-control flex items-center gap-2 cursor-pointer"
                    >
                      <ShoppingCart className="h-4 w-4" />
                      <span>مشاهده محصول</span>
                    </Link>
                  </div>
                </div>
              )}

              {/* Article Footer Actions & Wishlist Bar */}
              <div className="bg-card border border-border/80 rounded-surface p-4 sm:p-5 shadow-surface flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2.5 text-right w-full sm:w-auto">
                  <div className="p-2 rounded-control bg-rose-500/10 text-rose-500 border border-rose-500/20">
                    <Heart className="w-5 h-5 fill-rose-500" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-black text-foreground">
                      ذخیره و نشان کردن مقاله در پنل کاربری
                    </h4>
                    <p className="text-[11px] text-muted-foreground">
                      برای مطالعه در فرصت‌های بعدی به لیست علاقه‌مندی‌ها اضافه
                      نمایید.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
                  <button
                    type="button"
                    onClick={handleToggleWishlist}
                    className={`h-9 px-4 rounded-control border text-xs font-black transition-all flex items-center justify-center gap-2 duration-motion active:scale-[0.98] cursor-pointer shadow-control flex-1 sm:flex-initial ${
                      isFavorite
                        ? 'border-rose-500/50 bg-rose-500/10 text-rose-500'
                        : 'border-primary/40 bg-primary/10 hover:bg-primary/20 text-brand'
                    }`}
                  >
                    <Heart
                      className={`h-4 w-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`}
                    />
                    <span>
                      {isFavorite
                        ? 'نشان‌شده در علاقه‌مندی‌ها ✓'
                        : 'افزودن به علاقه‌مندی‌ها'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Comments Section */}
              <div className="bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <h3 className="font-bold text-base text-foreground flex items-center gap-2">
                    <MessageSquare className="h-5 w-5 text-primary" />
                    <span>دیدگاه‌ها و پرسش‌های کاربران</span>
                    <span className="text-xs font-normal text-muted-foreground">
                      ({article.comments?.length || 0})
                    </span>
                  </h3>
                </div>

                {/* Submit Comment Form */}
                <form onSubmit={handleCommentSubmit} className="space-y-4">
                  <h4 className="text-xs font-bold text-foreground">
                    دیدگاه یا پرسش خود را ثبت کنید:
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={commentName}
                      onChange={(e) => setCommentName(e.target.value)}
                      placeholder="نام و نام خانوادگی شما *"
                      className="rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    />
                    <input
                      type="email"
                      value={commentEmail}
                      onChange={(e) => setCommentEmail(e.target.value)}
                      placeholder="ایمیل شما (اختیاری - منتشر نمی‌شود)"
                      className="rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                    />
                  </div>
                  <textarea
                    rows={3}
                    required
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="دیدگاه، پرسش یا تجربه شما درباره این موضوع..."
                    className="w-full rounded-xl border border-border bg-background p-3 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary leading-relaxed"
                  />
                  <div className="flex items-center justify-between">
                    {commentSuccess && (
                      <span className="text-xs text-emerald-800 dark:text-emerald-300 font-semibold flex items-center gap-1">
                        <Check className="h-4 w-4" />
                        دیدگاه شما با موفقیت ثبت شد و پس از بررسی و تایید مدیر
                        منتشر خواهد شد.
                      </span>
                    )}
                    <button
                      type="submit"
                      disabled={commentSubmitting}
                      className="mr-auto px-5 py-2 rounded-xl bg-primary text-primary-foreground font-semibold text-xs hover:opacity-90 transition-opacity flex items-center gap-1.5 shadow-xs"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>
                        {commentSubmitting ? 'در حال ارسال...' : 'ارسال دیدگاه'}
                      </span>
                    </button>
                  </div>
                </form>

                {/* Comments List - Only approved comments */}
                {article.comments &&
                  article.comments.filter(
                    (c) => c.status === 'approved' || !c.status,
                  ).length > 0 && (
                    <div className="space-y-4 pt-6 border-t border-border">
                      {article.comments
                        .filter((c) => c.status === 'approved' || !c.status)
                        .map((c) => (
                          <div
                            key={c.id}
                            className="p-4 rounded-2xl bg-muted/30 border border-border/60 space-y-2 text-xs"
                          >
                            <div className="flex items-center justify-between text-muted-foreground">
                              <strong className="text-foreground font-semibold">
                                {c.author_name}
                              </strong>
                              <span>
                                {new Date(c.created_at).toLocaleDateString(
                                  'fa-IR',
                                )}
                              </span>
                            </div>
                            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                              {c.content}
                            </p>
                            {c.admin_reply && (
                              <div className="mr-3 p-3 rounded-xl bg-primary/60 dark:bg-primary/30 border-r-2 border-primary mt-2">
                                <span className="font-bold text-primary block mb-0.5">
                                  پاسخ تحریریه {getSiteBrandName()}:
                                </span>
                                <p className="text-slate-600 dark:text-slate-300">
                                  {c.admin_reply}
                                </p>
                              </div>
                            )}
                          </div>
                        ))}
                    </div>
                  )}
              </div>
            </div>

            {/* Sidebar (Desktop Sticky TOC + Related Articles) */}
            <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-20">
              {/* Table of Contents */}
              {article.table_of_contents &&
                article.table_of_contents.length > 0 && (
                  <div className="bg-card border border-border rounded-3xl p-6 shadow-xs space-y-4">
                    <h3 className="font-bold text-sm text-foreground flex items-center gap-2 border-b border-border pb-3">
                      <ListOrdered className="h-4 w-4 text-primary" />
                      <span>فهرست سرفصل‌های این مقاله</span>
                    </h3>
                    <nav className="space-y-1.5 max-h-[420px] overflow-y-auto scrollbar-thin pr-1 text-xs">
                      {article.table_of_contents.map((item) => (
                        <a
                          key={item.id}
                          href={`#${item.id}`}
                          onClick={(e) => handleTOCClick(e, item.id)}
                          className={`block py-1 text-muted-foreground hover:text-brand transition-colors leading-snug cursor-pointer ${
                            item.level === 3
                              ? 'pr-3 border-r border-border text-[11px] opacity-80'
                              : 'font-medium'
                          }`}
                        >
                          {item.text}
                        </a>
                      ))}
                    </nav>
                  </div>
                )}

              {/* Related Articles Widget */}
              {article.related_articles &&
                article.related_articles.length > 0 && (
                  <div className="bg-card border border-border rounded-3xl p-6 shadow-xs space-y-4">
                    <h3 className="font-bold text-sm text-foreground flex items-center gap-2 border-b border-border pb-3">
                      <BookOpen className="h-4 w-4 text-primary" />
                      <span>مقالات مرتبط و پیشنهادی</span>
                    </h3>
                    <div className="space-y-4">
                      {article.related_articles.map((rel) => (
                        <Link
                          key={rel.id}
                          to={`/blog/${rel.slug}`}
                          className="group flex items-start gap-3"
                        >
                          <EditorialImage
                            src={rel.cover_image}
                            alt={rel.title}
                            className="w-16 h-14 rounded-xl object-cover shrink-0 border border-border"
                          />
                          <div className="space-y-1">
                            <h4 className="text-xs font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                              {rel.title}
                            </h4>
                            <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                              <Clock className="h-3 w-3 text-primary" />
                              <span>
                                {rel.reading_time_minutes} دقیقه مطالعه
                              </span>
                            </span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

              {/* Quick Support Widget matching Screenshot 2 (LifeBuoy + Telegram only) */}
              <div className="rounded-surface border border-border/60 bg-card p-6 text-center space-y-4 shadow-surface">
                <div className="w-12 h-12 rounded-full border border-border/80 bg-muted/40 text-foreground flex items-center justify-center mx-auto shadow-control">
                  <LifeBuoy className="h-6 w-6 text-foreground" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-black text-sm text-foreground">
                    هنوز موفق به حل مشکل نشده‌اید؟
                  </h4>
                  <p className="text-xs text-muted-foreground leading-relaxed max-w-xs mx-auto">
                    اپراتورهای پشتیبانی فنی {getSiteBrandName()} آماده‌اند خطای
                    شما را به صورت دستی و اختصاصی بررسی نمایند.
                  </p>
                </div>
                <div className="pt-1">
                  <a
                    href={supportLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center w-full h-11 px-5 rounded-control bg-primary hover:bg-primary-hover text-primary-foreground font-black text-xs duration-motion ease-motion active:scale-[0.98] shadow-control cursor-pointer"
                  >
                    <span>ارتباط با پشتیبانی</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Customer Auth Modal for Gated Comment Action */}
      <AuthModal
        isOpen={isAuthOpen}
        initialMode="login"
        onClose={() => setIsAuthOpen(false)}
        onSuccess={() => setIsAuthOpen(false)}
      />
    </div>
  )
}
