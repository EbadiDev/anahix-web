import { expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import {
  CategoryPresets,
  categoryConflict,
  categoryPresets,
} from '../src/components/admin/CategoryPresets'

const categories = [
  {
    id: 'root',
    title_fa: 'نرم‌افزار',
    slug: 'software',
    sort_order: 1,
    is_active: true,
    children: [
      {
        id: 'child',
        parent_id: 'root',
        title_fa: 'گرافیک',
        slug: 'design',
        is_active: false,
        sort_order: 2,
      },
    ],
  },
]

test('category presets only fill the form and mark used slugs, including nested inactive categories', () => {
  const html = renderToStaticMarkup(
    <CategoryPresets
      categories={categories}
      slug=""
      parentId=""
      onSelect={() => {
        throw Error('unexpected selection')
      }}
    />,
  )
  expect(html).toContain('طراحی و گرافیک (موجود)')
  expect(html).toContain('هوش مصنوعی')
  expect(html).not.toContain('type="submit"')
  expect(html).toContain('type="button"')
})

test('category slugs are unique globally and Persian titles within one parent', () => {
  expect(categoryConflict(categories, '', 'متفاوت', ' DESIGN ')).toBeTruthy()
  expect(categoryConflict(categories, '', 'نرم افزار', 'app')).toBeTruthy()
  expect(categoryConflict(categories, 'root', 'گرافيك', 'graphic')).toBeTruthy()
  expect(categoryConflict(categories, '', 'گرافیک', 'graphic')).toBeUndefined()
})

test('all 12 presets have distinct short Persian descriptions shown in their tooltips', () => {
  const html = renderToStaticMarkup(
    <CategoryPresets
      categories={[]}
      slug=""
      parentId=""
      onSelect={() => {
        throw Error('unexpected selection')
      }}
    />,
  )
  const descriptions = new Set(
    categoryPresets.map((preset) => preset.description),
  )
  expect(descriptions.size).toBe(12)
  for (const description of descriptions) {
    expect(html).toContain(`title="${description}"`)
    expect(description).toMatch(/[آ-ی]/)
    expect(description.length).toBeLessThan(100)
  }
})
