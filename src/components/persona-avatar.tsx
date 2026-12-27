import type { ComponentProps } from 'react'

import { Avatar, AvatarFigure } from '@/components/ui/avatar'
import { getPersona } from '@/lib/personas'
import type { Persona } from '@/lib/preferences'

type PersonaAvatarProps = Pick<ComponentProps<typeof Avatar>, 'className' | 'size'> & {
  // None yet (a profile still in onboarding): the default character.
  persona: Persona | null | undefined
}

// A profile's character on its own color, wherever the app shows one.
export function PersonaAvatar({ persona, ...props }: PersonaAvatarProps) {
  const { color, imageUrl } = getPersona(persona)

  return (
    <Avatar color={color} {...props}>
      <AvatarFigure src={imageUrl} />
    </Avatar>
  )
}
