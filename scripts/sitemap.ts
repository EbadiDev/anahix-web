export type PublicEntry = {
  image_url?: string
  banner_url?: string
  cover_image?: string
  og_image_url?: string
  slug: string
  title?: string
  title_fa?: string
  description_fa?: string
  excerpt?: string
  meta_title?: string
  meta_description?: string
  is_active?: boolean
  is_published?: boolean
}
export type PublicRequest = (url: URL, init: RequestInit) => Promise<Response>
export async function sitemap(
  site: string,
  request: PublicRequest = fetch,
  entries?: Map<string, PublicEntry>,
) {
  const base = new URL(site)
  if (
    !['http:', 'https:'].includes(base.protocol) ||
    base.pathname !== '/' ||
    base.username ||
    base.password ||
    base.search ||
    base.hash
  )
    throw Error('Expected a public site origin')
  const paths = new Set([
    '/',
    '/category/all',
    '/offers',
    '/best-sellers',
    '/virtual-numbers',
    '/blog',
    '/help',
  ])
  for (const [api, prefix] of [
    ['products', 'products'],
    ['articles', 'blog'],
    ['help/guides', 'help'],
  ]) {
    let page = 1
    do {
      const url = new URL(`/api/v1/${api}`, base)
      if (api !== 'products')
        url.search = new URLSearchParams({
          page: String(page),
          page_size: '30',
        }).toString()
      const response = await request(url, {
        signal: AbortSignal.timeout(15000),
      })
      if (!response.ok) throw Error(`Cannot load ${api}`)
      const { code, data } = await response.json()
      const items = api === 'products' ? data : data?.items
      if (code !== 200 || !Array.isArray(items))
        throw Error(`Invalid ${api} data`)
      for (const item of items)
        if (
          typeof item?.slug === 'string' &&
          /^[\p{L}\p{M}\p{N}_\u200c-]+$/u.test(item.slug) &&
          item.is_active !== false &&
          item.is_published !== false
        ) {
          const path = `/${prefix}/${encodeURIComponent(item.slug)}`
          paths.add(path)
          entries?.set(path, item)
        }
      if (api === 'products' || page >= Number(data.total_pages || 1)) break
      page++
    } while (page <= 50000)
  }
  if (paths.size > 50000) throw Error('Sitemap needs splitting')
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...Array.from(
      paths,
      (path) => `<url><loc>${base.origin}${path}</loc></url>`,
    ),
    '</urlset>',
  ].join('\n')
}
if (import.meta.main) {
  const site = Bun.env.SITE_URL
  if (!site) throw Error('Set SITE_URL to the published origin')
  await Bun.write('dist/sitemap.xml', await sitemap(site))
}
