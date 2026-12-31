import { useMutation, useQueryClient } from '@tanstack/react-query'

import type { ProfileAvatar } from '@znamo/profile/avatar'
import { useProfilesStateQuery } from '@/lib/profiles-queries'
import { useAppState } from '@/lib/use-app-state'

// The open profile's avatar, and saving a new one.
export function useMyAvatar() {
  const { avatarColor, persona, setAvatar, submittedName } = useAppState()
  const { data: profiles } = useProfilesStateQuery()
  const queryClient = useQueryClient()
  const picture = profiles?.active?.picture ?? null

  const { mutate: saveAvatar } = useMutation<void, Error, ProfileAvatar>({
    mutationFn: async (next) => {
      if (next.picture && next.picture !== picture) {
        await window.profiles.setPicture(next.picture)
        await queryClient.invalidateQueries({ queryKey: ['profiles'] })
      }
      if (next.persona) setAvatar({ color: next.color, persona: next.persona })
    },
  })

  const avatar: ProfileAvatar = {
    color: avatarColor,
    name: submittedName,
    persona,
    picture,
    profileId: profiles?.active?.id ?? '',
  }
  return { avatar, saveAvatar }
}
