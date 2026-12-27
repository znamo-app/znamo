import type { ComponentProps } from 'react'

import { Avatar, AvatarFigure, AvatarPicture } from '@/components/ui/avatar'
import type { ProfileAvatar } from '@/lib/avatar'
import { getPersona } from '@/lib/personas'

type PersonaAvatarProps = Pick<ComponentProps<typeof Avatar>, 'className' | 'size'> &
  // No persona yet (a profile still in onboarding): the default character.
  Partial<ProfileAvatar>

// A profile's avatar, wherever the app shows one: its character on the color
// picked for it, or the person's own picture.
export function PersonaAvatar({ color, persona, picture, ...props }: PersonaAvatarProps) {
  if (persona === 'picture' && picture) {
    return (
      <Avatar {...props}>
        <AvatarPicture src={picture} />
      </Avatar>
    )
  }

  const character = getPersona(persona)
  return (
    <Avatar color={color ?? character.color} {...props}>
      <AvatarFigure src={character.imageUrl} />
    </Avatar>
  )
}
