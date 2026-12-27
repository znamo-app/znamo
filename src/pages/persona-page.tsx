import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import { OnboardingStep } from '@/components/onboarding/onboarding-step'
import { PersonaAvatar } from '@/components/persona-avatar'
import { Button } from '@/components/ui/button'
import { RadioCard } from '@/components/ui/radio-card'
import { RadioGroup } from '@/components/ui/radio-group'
import { getPersona, PERSONAS } from '@/lib/personas'
import { useAppState } from '@/lib/use-app-state'
import type { Persona } from '@/lib/preferences'

function shuffle<T>(items: T[]): T[] {
  const shuffled = [...items]

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }

  return shuffled
}

export const PersonaPage = () => {
  const navigate = useNavigate()
  const { persona, setPersona, submittedName } = useAppState()
  const { t } = useTranslation()
  // Randomized once per visit, not on every re-render, so picking one
  // doesn't reshuffle the options out from under the user.
  const [personaOptions] = useState(() => shuffle(PERSONAS))
  const [selected, setSelected] = useState<Persona>(persona ?? personaOptions[0].id)

  if (!submittedName) {
    return <Navigate replace to="/onboarding" />
  }

  function handleContinue() {
    setPersona(selected)
    navigate('/onboarding/role')
  }

  return (
    <OnboardingStep
      footer={
        <Button onClick={handleContinue} size="xl" type="button">
          {t('continue')}
        </Button>
      }
      media={
        <>
          <PersonaAvatar persona={selected} size="xl" />
          {t(getPersona(selected).labelKey)}
        </>
      }
      onBack={() => navigate('/onboarding')}
      step={2}
      title={t('personaTitle')}
    >
      <div className="flex flex-col gap-3">
        <RadioGroup
          aria-label={t('personaTitle')}
          className="grid grid-cols-4"
          onValueChange={(value) => setSelected(value as Persona)}
          value={selected}
        >
          {personaOptions.map((option) => (
            <RadioCard aria-label={t(option.labelKey)} key={option.id} value={option.id}>
              <PersonaAvatar persona={option.id} size="fill" />
            </RadioCard>
          ))}
        </RadioGroup>
        <p className="text-sm text-muted-foreground">{t('personaHint')}</p>
      </div>
    </OnboardingStep>
  )
}
