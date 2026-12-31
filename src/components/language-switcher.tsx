import { Globe } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { locales, type Locale } from '@/lib/i18n'
import { localeLabelKeys } from '@/lib/locale-labels'
import { cn } from '@/lib/utils'

// The app's language on the screens before the app itself (welcome steps,
// "Who's learning?"). In the app it's the sidebar's `LanguageMenu`.
type LanguageSwitcherProps = {
  className?: string
  locale: Locale
  onLocaleChange: (locale: Locale) => void
}

function LanguageSwitcher({ className, locale, onLocaleChange }: LanguageSwitcherProps) {
  const { t } = useTranslation()

  return (
    <Select onValueChange={(value) => onLocaleChange(value as Locale)} value={locale}>
      <SelectTrigger aria-label={t('language.label')} className={cn('h-8 w-36', className)}>
        <SelectValue>
          <Globe aria-hidden="true" />
          <span className="truncate">{t(localeLabelKeys[locale])}</span>
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {locales.map((option) => (
          <SelectItem key={option} value={option}>
            {t(localeLabelKeys[option])}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export { LanguageSwitcher }
