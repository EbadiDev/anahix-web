import { countries } from 'country-flag-icons'
import * as flags from 'country-flag-icons/react/3x2'
import type React from 'react'
import type { VirtualNumberCountry } from '../../types'

const normalize = (s: string) => s.toLowerCase().replace(/[^a-z]/g, '')
const names = new Intl.DisplayNames('en', { type: 'region' })
const isoByName = new Map(
  countries
    .filter((code) => /^[A-Z]{2}$/.test(code))
    .map((code) => [normalize(names.of(code) || code), code]),
)

// Comprehensive dictionary mapping country identifiers to ISO 3166-1 alpha-2 codes
const ISO_COUNTRY_CODES: Record<string, string> = {
  easttimor: 'tl',
  capeverde: 'cv',
  salvador: 'sv',
  // Common 5SIM identifiers
  england: 'gb',
  greatbritain: 'gb',
  uk: 'gb',
  usa: 'us',
  unitedstates: 'us',
  germany: 'de',
  netherlands: 'nl',
  france: 'fr',
  sweden: 'se',
  canada: 'ca',
  spain: 'es',
  indonesia: 'id',
  malaysia: 'my',
  thailand: 'th',
  brazil: 'br',
  india: 'in',
  turkey: 'tr',
  uae: 'ae',
  unitedarabemirates: 'ae',
  poland: 'pl',
  georgia: 'ge',
  romania: 'ro',
  russia: 'ru',
  ukraine: 'ua',
  philippines: 'ph',
  vietnam: 'vn',
  singapore: 'sg',
  australia: 'au',
  argentina: 'ar',
  colombia: 'co',
  southafrica: 'za',
  egypt: 'eg',
  pakistan: 'pk',
  bangladesh: 'bd',
  mexico: 'mx',
  italy: 'it',
  portugal: 'pt',
  czech: 'cz',
  czechrepublic: 'cz',
  austria: 'at',
  belgium: 'be',
  denmark: 'dk',
  finland: 'fi',
  norway: 'no',
  greece: 'gr',
  switzerland: 'ch',
  ireland: 'ie',
  newzealand: 'nz',
  japan: 'jp',
  korea: 'kr',
  southkorea: 'kr',
  china: 'cn',
  hongkong: 'hk',
  taiwan: 'tw',
  israel: 'il',
  saudiarabia: 'sa',
  qatar: 'qa',
  kuwait: 'kw',
  oman: 'om',
  morocco: 'ma',
  algeria: 'dz',
  tunisia: 'tn',
  nigeria: 'ng',
  kenya: 'ke',
  ghana: 'gh',
  kazakhstan: 'kz',
  uzbekistan: 'uz',
  kyrgyzstan: 'kg',
  tajikistan: 'tj',
  armenia: 'am',
  azerbaijan: 'az',
  moldova: 'md',
  lithuania: 'lt',
  latvia: 'lv',
  estonia: 'ee',
  hungary: 'hu',
  slovakia: 'sk',
  slovenia: 'si',
  croatia: 'hr',
  serbia: 'rs',
  bulgaria: 'bg',
  cyprus: 'cy',
  chile: 'cl',
  peru: 'pe',
  ecuador: 'ec',
  venezuela: 've',
  cambodia: 'kh',
  myanmar: 'mm',
  laos: 'la',
  nepal: 'np',
  srilanka: 'lk',
  ivorycoast: 'ci',
  senegal: 'sn',
  cameroon: 'cm',
  bolivia: 'bo',
  uruguay: 'uy',
  paraguay: 'py',
  panama: 'pa',
  costarica: 'cr',
  guatemala: 'gt',
  honduras: 'hn',
  nicaragua: 'ni',
  elsalvador: 'sv',
  dominican: 'do',
  jamaica: 'jm',
  trinidad: 'tt',
  bahamas: 'bs',
  luxembourg: 'lu',
  iceland: 'is',
  malta: 'mt',
  albania: 'al',
  bosnia: 'ba',
  macedonia: 'mk',
  montenegro: 'me',
  kosovo: 'xk',
  belarus: 'by',
  jordan: 'jo',
  lebanon: 'lb',
  iraq: 'iq',
  yemen: 'ye',
  bahrain: 'bh',
  palestine: 'ps',
  afghanistan: 'af',
  mongolia: 'mn',
  fiji: 'fj',
  papuanewguinea: 'pg',
  ethiopia: 'et',
  tanzania: 'tz',
  uganda: 'ug',
  zambia: 'zm',
  zimbabwe: 'zw',
}

interface CountryFlagProps {
  country: string
  countryCode?: string
  flagUrl?: string
  countryFlag?: string
  className?: string
  width?: number
  height?: number
}

export const CountryFlag: React.FC<CountryFlagProps> = ({
  country,
  countryCode,
  countryFlag = '🌐',
  className = 'w-7 h-5 object-cover rounded-xs border border-border/50 shrink-0 shadow-xs',
  width = 28,
  height = 20,
}) => {
  const code = isoCode(country, countryCode)
  const Flag =
    Object.hasOwn(flags, code) && /^[A-Z]{2}$/.test(code)
      ? // biome-ignore lint/performance/noDynamicNamespaceImportAccess: Every ISO code can be returned by the live catalog.
        flags[code as keyof typeof flags]
      : null
  return Flag ? (
    <Flag
      className={className}
      role="img"
      aria-label={country}
      width={width}
      height={height}
    />
  ) : (
    <span
      className="inline-flex items-center justify-center text-lg shrink-0 leading-none"
      role="img"
      aria-label={country}
    >
      {countryFlag || '🌐'}
    </span>
  )
}

function isoCode(country: string, countryCode?: string) {
  const raw = normalize(country)
  // Legacy APIs guessed a code from the first two letters. Prefer a verified
  // country name or alias over those codes (e.g. Angola is AO, not AN).
  return (
    (Object.hasOwn(ISO_COUNTRY_CODES, raw) && ISO_COUNTRY_CODES[raw]) ||
    isoByName.get(raw) ||
    countryCode ||
    (/^[a-z]{2}$/.test(raw) ? raw : '')
  ).toUpperCase()
}

const persianCountries = new Intl.DisplayNames('fa', {
  type: 'region',
  fallback: 'none',
})
export function localizeCountry(
  row: VirtualNumberCountry,
): VirtualNumberCountry {
  const code = isoCode(row.country, row.country_code)
  if (!/^[A-Z]{2}$/.test(code) || !Object.hasOwn(flags, code)) return row
  const country_name_fa = /[آ-ی]/.test(row.country_name_fa || '')
    ? row.country_name_fa
    : persianCountries.of(code) || row.country_name_fa || row.country
  return { ...row, country_code: code.toLowerCase(), country_name_fa }
}
