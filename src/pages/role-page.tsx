import { GraduationCap, PencilLine, type LucideIcon } from 'lucide-react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import { OnboardingStep } from '@/components/onboarding/onboarding-step'
import { PersonaAvatar } from '@/components/persona-avatar'
import {
  ActionCard,
  ActionCardContent,
  ActionCardDescription,
  ActionCardIcon,
  ActionCardTitle,
} from '@/components/ui/action-card'
import { useAppState } from '@/lib/use-app-state'
import { useMyAvatar } from '@/lib/use-my-avatar'
import type { UserRole } from '@znamo/profile/profile'

const roleOptions: { color: string; descriptionKey: string; icon: LucideIcon; role: UserRole }[] = [
  {
    color: 'var(--brand-sage)',
    descriptionKey: 'settings.role.studentDescription',
    icon: GraduationCap,
    role: 'student',
  },
  {
    color: 'var(--brand-cornflower)',
    descriptionKey: 'settings.role.teacherDescription',
    icon: PencilLine,
    role: 'teacher',
  },
]

export const RolePage = () => {
  const navigate = useNavigate()
  const { persona, setRole, submittedName } = useAppState()
  const { avatar } = useMyAvatar()
  const { t } = useTranslation()

  if (!submittedName) {
    return <Navigate replace to="/onboarding" />
  }

  if (!persona) {
    return <Navigate replace to="/onboarding/persona" />
  }

  function handleSelect(nextRole: UserRole) {
    setRole(nextRole)
    navigate('/')
  }

  return (
    <OnboardingStep
      description={t('roleSubtitle')}
      media={<PersonaAvatar avatar={avatar} size="xl" />}
      onBack={() => navigate('/onboarding/persona')}
      step={3}
      title={t('roleTitle', { name: submittedName })}
    >
      <div className="flex flex-col gap-3">
        {roleOptions.map(({ color, descriptionKey, icon: Icon, role }) => (
          <ActionCard data-testid={`role-${role}`} key={role} onClick={() => handleSelect(role)}>
            <ActionCardIcon color={color}>
              <Icon />
            </ActionCardIcon>
            <ActionCardContent>
              <ActionCardTitle>{t(`roles.${role}`)}</ActionCardTitle>
              <ActionCardDescription>{t(descriptionKey)}</ActionCardDescription>
            </ActionCardContent>
          </ActionCard>
        ))}
      </div>
    </OnboardingStep>
  )
}
