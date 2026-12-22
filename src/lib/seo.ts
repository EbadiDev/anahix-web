import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { getSiteBrandName } from '../utils/brand'

const pages: Record<string, string> = {
  '/': 'اشتراک‌های دیجیتال و ابزارهای هوش مصنوعی',
  '/offers': 'پیشنهادهای ویژه',
  '/best-sellers': 'پرفروش‌ترین اشتراک‌ها',
  '/blog': 'مجله و آموزش‌ها',
  '/help': 'مرکز راهنما',
  '/virtual-numbers': 'خرید شماره مجازی',
  '/track': 'پیگیری سفارش',
  '/profile': 'حساب کاربری',
}
type Metadata = {
  title: string
  description: string
  image?: string
  canonical?: string
  type?: 'article' | 'product'
  schema?: Record<string, unknown>
  privatePage?: boolean
}
let home: Metadata | undefined
export function setHomeMetadata(data: Metadata) {
  home = data
  if (location.pathname === '/') writeMetadata(data)
}
export function absolute(value?: string) {
  if (!value) return
  try {
    const url = new URL(value, location.origin)
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.href
  } catch {}
}
export function writeMetadata(data: Metadata) {
  const url = absolute(data.canonical) ?? location.origin + location.pathname
  document.title = data.title
  const meta = (key: string, content?: string) => {
    const attr = key.startsWith('og:') ? 'property' : 'name'
    let tag = document.head.querySelector<HTMLMetaElement>(
      `meta[${attr}="${key}"]`,
    )
    if (!content) {
      tag?.remove()
      return
    }
    if (!tag) {
      tag = document.createElement('meta')
      tag.setAttribute(attr, key)
      document.head.append(tag)
    }
    tag.content = content
  }
  meta('description', data.description)
  meta('robots', data.privatePage ? 'noindex, nofollow' : 'index, follow')
  meta('og:title', data.title)
  meta('og:description', data.description)
  meta('og:type', data.type ?? 'website')
  meta('og:url', data.privatePage ? undefined : url)
  meta('og:image', absolute(data.image))
  document.head.querySelector('link[rel=canonical]')?.remove()
  if (!data.privatePage) {
    const link = document.createElement('link')
    link.rel = 'canonical'
    link.href = url
    document.head.append(link)
  }
  document.getElementById('route-schema')?.remove()
  if (data.schema && !data.privatePage) {
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.id = 'route-schema'
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      url,
      ...data.schema,
    })
    document.head.append(script)
  }
}
export function RouteMetadata() {
  const { pathname } = useLocation()
  useLayoutEffect(() => {
    if (pathname === '/' && home) {
      writeMetadata(home)
      return
    }
    const label =
      pages[pathname] ??
      (pathname.startsWith('/category/')
        ? 'دسته‌بندی اشتراک‌ها'
        : getSiteBrandName())
    const brand = getSiteBrandName()
    writeMetadata({
      title: label === brand ? brand : `${label} | ${brand}`,
      description: `${label} در ${brand}`,
      privatePage:
        pathname === '/profile' ||
        pathname === '/track' ||
        (!pages[pathname] && !pathname.startsWith('/category/')),
    })
  }, [pathname])
  return null
}
