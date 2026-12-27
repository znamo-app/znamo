import type { ComponentProps } from 'react'

import { Avatar, AvatarFigure, AvatarInitials, AvatarPicture } from '@/components/ui/avatar'
import { defaultAvatarColor, initialsColor, nameInitials, type ProfileAvatar } from '@znamo/profile/avatar'
import { getCharacter } from '@/lib/personas'

type PersonaAvatarProps = Pick<ComponentProps<typeof Avatar>, 'className' | 'size'> & { avatar: ProfileAvatar }

// A profile's avatar, wherever the app shows one: its character or its
// initials on a color, or the person's own picture.
export function PersonaAvatar({ avatar, ...props }: PersonaAvatarProps) {
  if (avatar.persona === 'picture' && avatar.picture) {
    return (
      <Avatar {...props}>
        <AvatarPicture src={avatar.picture} />
      </Avatar>
    )
  }

  const character = getCharacter(avatar.persona)
  const color = avatar.color ?? defaultAvatarColor(avatar)
  return (
    <Avatar color={color} {...props}>
      {character ? (
        <AvatarFigure src={character.imageUrl} />
      ) : (
        <AvatarInitials style={{ color: initialsColor(color) }}>{nameInitials(avatar.name)}</AvatarInitials>
      )}
    </Avatar>
  )
}
