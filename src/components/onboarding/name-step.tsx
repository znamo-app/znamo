import type { FormEvent, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { OnboardingStep } from '@/components/onboarding/onboarding-step'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Logo, Wordmark } from '@/components/ui/logo'
import { Spinner } from '@/components/ui/spinner'

type NameStepProps = {
  autoFocus?: boolean
  canContinue: boolean
  description: string
  error?: string | null
  isPending?: boolean
  name: string
  onNameChange: (name: string) => void
  onSubmit: () => void
  // Beside Continue, e.g. Cancel.
  secondaryAction?: ReactNode
  title: string
}

// The first step: what the profile is called. Used by the first start and New
// profile (the launcher), and to change the name while still in onboarding.
export function NameStep({
  autoFocus,
  canContinue,
  description,
  error,
  isPending = false,
  name,
  onNameChange,
  onSubmit,
  secondaryAction,
  title,
}: NameStepProps) {
  const { t } = useTranslation()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (canContinue && !isPending) onSubmit()
  }

  return (
    <form className="w-full max-w-240" data-testid="name-step" onSubmit={handleSubmit}>
      <OnboardingStep
        description={description}
        footer={
          <>
            <Button disabled={!canContinue || isPending} size="xl" type="submit">
              {isPending && <Spinner aria-hidden="true" />}
              {t('continue')}
            </Button>
            {secondaryAction}
          </>
        }
        media={
          <>
            <Logo size="xl" variant="shapes" />
            <Wordmark />
          </>
        }
        step={1}
        title={title}
      >
        <Field>
          <FieldLabel htmlFor="name">{t('nameLabel')}</FieldLabel>
          <Input
            aria-describedby="name-hint"
            aria-invalid={Boolean(error)}
            autoComplete="nickname"
            autoFocus={autoFocus}
            id="name"
            onChange={(event) => onNameChange(event.target.value)}
            placeholder={t('namePlaceholder')}
            size="lg"
            value={name}
          />
          {error && <FieldError>{error}</FieldError>}
          <FieldDescription id="name-hint">{t('nameHint')}</FieldDescription>
        </Field>
      </OnboardingStep>
    </form>
  )
}
