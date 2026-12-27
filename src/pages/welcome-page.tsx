import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import { NameStep } from '@/components/onboarding/name-step'
import { useAppState } from '@/lib/use-app-state'

export const WelcomePage = () => {
  const navigate = useNavigate()
  const { nickname, setNickname, submitNickname } = useAppState()
  const { t } = useTranslation()

  function handleSubmit() {
    submitNickname(nickname.trim())
    navigate('/onboarding/persona')
  }

  return (
    <NameStep
      canContinue={Boolean(nickname.trim())}
      description={t('welcomeSubtitle')}
      name={nickname}
      onNameChange={setNickname}
      onSubmit={handleSubmit}
      title={t('welcomeTitle')}
    />
  )
}
