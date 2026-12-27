import { type AvatarColorId, AVATAR_COLORS as COLORS, type CharacterId, CHARACTERS, type Persona } from '@znamo/profile/avatar'

import bunUrl from '@/assets/avatars/bun.png'
import bunsUrl from '@/assets/avatars/buns.png'
import catUrl from '@/assets/avatars/cat.png'
import curlsUrl from '@/assets/avatars/curls.png'
import glassesUrl from '@/assets/avatars/glasses.png'
import monsterUrl from '@/assets/avatars/monster.png'
import robotUrl from '@/assets/avatars/robot.png'

// The desktop's drawings and words for the shared avatars (@znamo/profile).

const COLOR_LABELS: Record<AvatarColorId, string> = {
  apricot: 'avatarPicker.colors.apricot',
  cornflower: 'avatarPicker.colors.cornflower',
  paper: 'avatarPicker.colors.paper',
  sage: 'avatarPicker.colors.sage',
}

// The colors offered behind a character, before "any other color".
export const AVATAR_COLORS = COLORS.map(({ hex, id }) => ({ hex: hex as string, labelKey: COLOR_LABELS[id] }))

// `imageUrl` is the character cut out, without a background.
const DRAWINGS: Record<CharacterId, { imageUrl: string; labelKey: string }> = {
  'course-boy': { imageUrl: glassesUrl, labelKey: 'personas.glasses' },
  'course-bot': { imageUrl: robotUrl, labelKey: 'personas.robot' },
  'course-buns': { imageUrl: bunsUrl, labelKey: 'personas.longHair' },
  'course-cat': { imageUrl: catUrl, labelKey: 'personas.cat' },
  'course-curls': { imageUrl: curlsUrl, labelKey: 'personas.curls' },
  'course-girl': { imageUrl: bunUrl, labelKey: 'personas.bun' },
  'course-monster': { imageUrl: monsterUrl, labelKey: 'personas.monster' },
}

export const PERSONAS = CHARACTERS.map((character) => ({ ...character, ...DRAWINGS[character.id] }))

// Undefined for the initials, the person's own picture and none picked yet.
export function getCharacter(persona: Persona | null | undefined) {
  return PERSONAS.find((option) => option.id === persona)
}
