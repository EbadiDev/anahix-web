import { expect, test } from 'bun:test'
import { sitemap } from '../scripts/sitemap'

test('sitemap includes only published public pages', async () => {
  const xml = await sitemap('https://example.invalid', async (url) =>
    Response.json({
      code: 200,
      data: String(url).endsWith('products')
        ? [{ slug: 'demo' }]
        : {
            items: [{ slug: 'guide' }, { slug: 'hidden', is_published: false }],
          },
    }),
  )
  expect(xml).toContain('/products/demo')
  expect(xml).toContain('/help/guide')
  expect(xml).not.toMatch(/profile|admin|hidden/)
})
