import type { ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { LanguageSwitcher } from '@/components/language-switcher'
import { Button } from '@/components/ui/button'
import { CardDescription, CardTitle } from '@/components/ui/card'
import {
  SplitCard,
  SplitCardContent,
  SplitCardFooter,
  SplitCardHeader,
  SplitCardMedia,
} from '@/components/ui/split-card'
import { useAppState } from '@/lib/use-app-state'

const STEP_COUNT = 3

type OnboardingStepProps = {
  children: ReactNode
  description?: ReactNode
  // The step's buttons, at the bottom.
  footer?: ReactNode
  // The picture on the green side.
  media: ReactNode
  onBack?: () => void
  step: number
  title: ReactNode
}

// One step of setting up a profile: name, avatar, role. The same frame for
// each, with the language choice always at hand.
export function OnboardingStep({ children, description, footer, media, onBack, step, title }: OnboardingStepProps) {
  const { locale, setLocale } = useAppState()
  const { t } = useTranslation()

  return (
    <SplitCard>
      <SplitCardMedia>{media}</SplitCardMedia>
      <SplitCardContent>
        <SplitCardHeader>
          <div className="flex items-center gap-2">
            {onBack && (
              <Button className="-ml-2.5" onClick={onBack} type="button" variant="ghost">
                <ArrowLeft aria-hidden="true" />
                {t('back')}
              </Button>
            )}
            <span>{t('onboardingStep', { current: step, total: STEP_COUNT })}</span>
          </div>
          <LanguageSwitcher locale={locale} onLocaleChange={setLocale} />
        </SplitCardHeader>
        <div className="flex flex-col gap-3">
          <CardTitle render={<h1 />} size="xl">
            {title}
          </CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </div>
        {children}
        {footer && <SplitCardFooter>{footer}</SplitCardFooter>}
      </SplitCardContent>
    </SplitCard>
  )
}
