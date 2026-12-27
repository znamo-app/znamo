import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import { AvatarPicker } from '@/components/avatar-picker'
import { OnboardingStep } from '@/components/onboarding/onboarding-step'
import { PersonaAvatar } from '@/components/persona-avatar'
import { Button } from '@/components/ui/button'
import type { ProfileAvatar } from '@/lib/avatar'
import { getPersona, PERSONAS } from '@/lib/personas'
import { useAppState } from '@/lib/use-app-state'
import { useMyAvatar } from '@/lib/use-my-avatar'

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
  const { submittedName } = useAppState()
  const { avatar, saveAvatar } = useMyAvatar()
  const { t } = useTranslation()
  // Randomized once per visit, not on every re-render, so picking one
  // doesn't reshuffle the options out from under the user.
  const [personaOptions] = useState(() => shuffle(PERSONAS))
  // Saved on Continue; until then only what was changed here.
  const [changed, setChanged] = useState<ProfileAvatar | null>(null)
  const selected = changed ?? { ...avatar, persona: avatar.persona ?? personaOptions[0].id }

  if (!submittedName) {
    return <Navigate replace to="/onboarding" />
  }

  function handleContinue() {
    saveAvatar(selected, { onSuccess: () => navigate('/onboarding/role') })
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
          <PersonaAvatar {...selected} size="xl" />
          {t(selected.persona === 'picture' ? 'avatarPicker.yourPicture' : getPersona(selected.persona).labelKey)}
        </>
      }
      onBack={() => navigate('/onboarding')}
      step={2}
      description={t('personaHint')}
      title={t('personaTitle')}
    >
      <AvatarPicker aria-label={t('personaTitle')} onChange={setChanged} personas={personaOptions} value={selected} />
    </OnboardingStep>
  )
}
