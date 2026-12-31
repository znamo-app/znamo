// The languages Znamo's apps and course packages speak. Each app sets up its
// own translations (the desktop's src/lib/i18n.ts) from these.
export const locales = ['en', 'sr', 'sr-Cyrl'] as const
export type Locale = (typeof locales)[number]

export function isLocale(value: unknown): value is Locale {
  return locales.includes(value as Locale)
}

// A language in two letters, in its own script, for where its name doesn't fit
// (the names are in @znamo/locales). Never a flag: that's a country, and both
// Serbian scripts would get the same one (SLJ-283).
export const localeCodes: Record<Locale, string> = { en: 'EN', sr: 'SR', 'sr-Cyrl': 'СР' }

// The languages of a course: "EN SR СР".
export function localeCodesText(of: readonly Locale[]): string {
  return of.map((locale) => localeCodes[locale]).join(' ')
}
