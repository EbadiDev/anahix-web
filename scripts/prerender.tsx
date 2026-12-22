import { renderToStaticMarkup } from 'react-dom/server'
import { type PublicEntry, sitemap } from './sitemap'

const sections: Record<string, string> = {
  '/': 'فروشگاه خدمات دیجیتال',
  '/category/all': 'همهٔ اشتراک‌ها',
  '/offers': 'پیشنهادهای ویژه',
  '/best-sellers': 'محصولات پرفروش',
  '/virtual-numbers': 'شمارهٔ مجازی',
  '/blog': 'وبلاگ',
  '/help': 'مرکز راهنما',
}
export function prerender(
  template: string,
  origin: string,
  path: string,
  entries: Map<string, PublicEntry>,
  brand: string,
) {
  const item = entries.get(path)
  const name = item?.title_fa || item?.title || sections[path] || brand
  const title = item?.meta_title || [name, brand].join(' | ')
  const description =
    item?.meta_description || item?.excerpt || item?.description_fa || title
  const url = origin + path
  const source =
    item?.og_image_url ||
    item?.image_url ||
    item?.banner_url ||
    item?.cover_image
  const image =
    source && URL.canParse(source, origin) ? new URL(source, origin) : null
  const category = path.split('/')[1]
  const links = Array.from(entries)
    .filter(
      ([href]) =>
        path === '/' ||
        (path === '/category/all' && href.startsWith('/products/')) ||
        (['blog', 'help'].includes(category) &&
          href.startsWith(`/${category}/`)),
    )
    .slice(0, 24)
  const head = renderToStaticMarkup(
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      {image && ['http:', 'https:'].includes(image.protocol) && (
        <meta property="og:image" content={image.href} />
      )}
      <meta
        property="og:type"
        content={
          item ? (category === 'products' ? 'product' : 'article') : 'website'
        }
      />
    </>,
  )
  const body = renderToStaticMarkup(
    <main className="mx-auto max-w-5xl p-6 space-y-5">
      <a href="/">{brand}</a>
      <h1 className="text-2xl font-bold">{name}</h1>
      <p>{description}</p>
      <nav className="flex flex-wrap gap-4">
        {Object.entries(sections).map(([href, text]) => (
          <a key={href} href={href}>
            {text}
          </a>
        ))}
      </nav>
      {!item && (
        <ul>
          {links.map(([href, entry]) => (
            <li key={href}>
              <a href={href}>{entry.title_fa || entry.title || entry.slug}</a>
            </li>
          ))}
        </ul>
      )}
    </main>,
  )
  return template
    .replace(/<title>.*?<\/title>/, '')
    .replace(/<meta name="description"[^>]*>/, '')
    .replace('</head>', () => `${head}</head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`)
}
if (import.meta.main) {
  const fixture = Bun.argv.includes('--fixture')
  const site = fixture ? 'https://example.invalid' : Bun.env.SITE_URL
  if (!site) throw Error('Set SITE_URL to the published origin')
  const origin = new URL(site).origin
  const theme = fixture
    ? null
    : await fetch(new URL('/api/v1/system/theme', origin)).then((res) =>
        res.json(),
      )
  const brand =
    theme?.data?.site_name_fa?.trim() ||
    theme?.data?.site_name_en?.trim() ||
    'فروشگاه'
  const entries = new Map<string, PublicEntry>()
  const xml = await sitemap(
    site,
    fixture
      ? async (url) =>
          Response.json({
            code: 200,
            data: url.pathname.endsWith('products')
              ? [
                  {
                    slug: 'demo',
                    image_url: '/sample.webp',
                    title_fa: 'اشتراک آزمایشی',
                    description_fa: '<img src=x onerror=alert(1)>',
                  },
                ]
              : { items: [] },
          })
      : fetch,
    entries,
  )
  const out = fixture ? 'node_modules/.cache/public-preview' : 'dist'
  const template = await Bun.file('dist/index.html').text()
  if (!template.includes('<div id="root"></div>'))
    throw Error('Rebuild the client before prerendering')
  for (const path of [...Object.keys(sections), ...entries.keys()]) {
    const target = decodeURIComponent(path).replace(/\/$/, '')
    await Bun.write(
      `${out + target}/index.html`,
      prerender(template, origin, path, entries, brand),
    )
  }
  await Bun.write(`${out}/sitemap.xml`, xml)
}
