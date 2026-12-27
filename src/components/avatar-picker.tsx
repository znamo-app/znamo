import { useRef, useState, type ChangeEvent } from 'react'
import { ImageUp } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { PersonaAvatar } from '@/components/persona-avatar'
import { Button } from '@/components/ui/button'
import { FieldError, FieldTitle } from '@/components/ui/field'
import { RadioCard, RadioCardButton } from '@/components/ui/radio-card'
import { RadioGroup } from '@/components/ui/radio-group'
import { CustomColorSwatch, RadioSwatch } from '@/components/ui/radio-swatch'
import { PICTURE_TYPES, prepareAvatarPicture } from '@/lib/avatar-picture'
import { AVATAR_COLORS, PERSONAS } from '@/lib/personas'
import { defaultAvatarColor, type Persona, type ProfileAvatar } from '@znamo/profile/avatar'

type AvatarPickerProps = {
  'aria-label': string
  // The grid's columns: eight choices.
  className?: string
  onChange: (avatar: ProfileAvatar) => void
  // The characters, in the order to show them.
  personas?: typeof PERSONAS
  value: ProfileAvatar
}

// Picking a profile's avatar: a character and the color behind it, or the
// person's own picture. With none of them picked it's the name's initials.
export function AvatarPicker({ className, onChange, personas = PERSONAS, value, ...props }: AvatarPickerProps) {
  const { t } = useTranslation()
  const fileInput = useRef<HTMLInputElement>(null)
  const [isUnreadable, setIsUnreadable] = useState(false)
  const showsInitials = value.persona === null || value.persona === 'initials'
  const showsPicture = value.persona === 'picture'
  const color = value.color ?? defaultAvatarColor(value)
  const isCustomColor = !AVATAR_COLORS.some((option) => option.hex === color)

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    // So picking the same file again counts as a change.
    event.target.value = ''
    if (!file) return

    try {
      const picture = await prepareAvatarPicture(file)
      setIsUnreadable(false)
      onChange({ ...value, persona: 'picture', picture })
    } catch {
      setIsUnreadable(true)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <RadioGroup
        aria-label={props['aria-label']}
        className={className ?? 'grid grid-cols-4'}
        onValueChange={(persona) => onChange({ ...value, persona: persona as Persona })}
        value={value.persona ?? ''}
      >
        {personas.map((option) => (
          <RadioCard aria-label={t(option.labelKey)} key={option.id} value={option.id}>
            <PersonaAvatar avatar={{ ...value, persona: option.id }} size="fill" />
          </RadioCard>
        ))}
        {value.picture ? (
          <RadioCard aria-label={t('avatarPicker.yourPicture')} value="picture">
            <PersonaAvatar avatar={{ ...value, persona: 'picture' }} size="fill" />
          </RadioCard>
        ) : (
          <RadioCardButton
            aria-label={t('avatarPicker.addPicture')}
            onClick={() => fileInput.current?.click()}
            title={t('avatarPicker.addPicture')}
          >
            <ImageUp aria-hidden="true" />
          </RadioCardButton>
        )}
      </RadioGroup>
      <input
        accept={PICTURE_TYPES}
        aria-hidden="true"
        className="hidden"
        data-testid="avatar-picture-input"
        onChange={(event) => void handleFile(event)}
        ref={fileInput}
        tabIndex={-1}
        type="file"
      />
      {isUnreadable && <FieldError>{t('avatarPicker.unreadable')}</FieldError>}
      {/* As tall either way, so nothing moves when the choice changes. */}
      <div className="flex min-h-17 items-end justify-between gap-3">
        {showsPicture ? (
          <Button className="self-start" onClick={() => fileInput.current?.click()} type="button" variant="outline">
            <ImageUp aria-hidden="true" />
            {t('avatarPicker.changePicture')}
          </Button>
        ) : (
          <div className="flex flex-col gap-2">
            <FieldTitle>{t('avatarPicker.background')}</FieldTitle>
            <div className="flex flex-wrap gap-1">
              <RadioGroup
                aria-label={t('avatarPicker.background')}
                className="flex-row gap-1"
                onValueChange={(next) => onChange({ ...value, color: next as string })}
                value={isCustomColor ? '' : color}
              >
                {AVATAR_COLORS.map((option) => (
                  <RadioSwatch aria-label={t(option.labelKey)} color={option.hex} key={option.hex} value={option.hex} />
                ))}
              </RadioGroup>
              <CustomColorSwatch
                aria-label={t('colorPicker.customColor')}
                onValueChange={(next) => onChange({ ...value, color: next })}
                selected={isCustomColor}
                title={t('colorPicker.customColor')}
                value={color}
              />
            </div>
          </div>
        )}
        {!showsInitials && (
          <Button
            className={showsPicture ? 'self-start' : undefined}
            onClick={() => onChange({ ...value, persona: 'initials' })}
            type="button"
            variant="ghost"
          >
            {t('avatarPicker.useInitials')}
          </Button>
        )}
      </div>
    </div>
  )
}
