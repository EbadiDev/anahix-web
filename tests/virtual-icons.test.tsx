import { expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { CountryFlag } from '../src/components/virtual/CountryFlag'
import { ServiceBrandIcon } from '../src/components/virtual/ServiceBrandIcon'

const icon = (slug: string, iconUrl = slug) =>
  renderToStaticMarkup(<ServiceBrandIcon slug={slug} iconUrl={iconUrl} />)
test('service icon keys resolve locally, with a specific mark per brand', () => {
  const brands = [
    'telegram',
    'steam',
    'openai',
    'whatsapp',
    'google',
    'gmail',
    'youtube',
    'claude',
    'discord',
    'instagram',
    'twitter',
    'apple',
    'microsoft',
    'tiktok',
    'netflix',
    'spotify',
    'binance',
    'uber',
    'paypal',
    'amazon',
    'facebook',
    'snapchat',
    'vk',
  ]
  const marks = brands.map((b) => icon(b))
  for (const mark of marks) {
    expect(mark).toContain('<svg')
    expect(mark).not.toContain('<img')
  }
  expect(new Set(marks).size).toEqual(brands.length)
  expect(icon(' Steam ', 'https://example.invalid/unknown')).toEqual(
    icon('steam'),
  )
  expect(icon('x')).toEqual(icon('twitter'))
})
test('unknown slugs do not trigger accidental external requests', () => {
  expect(icon('newservice', 'message-square')).toContain('>NE<')
  expect(icon('newservice', '//example.invalid/logo.svg')).not.toContain('<img')
  expect(icon('newservice', '/uploads/mark.svg')).toContain(
    'src="/uploads/mark.svg"',
  )
})
test('country flags use ISO identities, even with legacy guessed country codes', () => {
  const flag = (country: string, countryCode?: string) =>
    renderToStaticMarkup(
      <CountryFlag country={country} countryCode={countryCode} />,
    )
  expect(flag('telegram', 'XX')).not.toContain('<svg')
  expect(flag('constructor')).not.toContain('<svg')
  for (const [name, code] of [
    ['england', 'gb'],
    ['easttimor', 'tl'],
    ['salvador', 'sv'],
    ['angola', 'ao'],
    ['guineabissau', 'gw'],
    ['northmacedonia', 'mk'],
  ]) {
    const actual = flag(name, name.substring(0, 2)).replaceAll(name, 'sample')
    expect(actual).toContain('<svg')
    expect(actual).toEqual(flag('sample', code))
  }
})
