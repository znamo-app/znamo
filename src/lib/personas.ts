import bunUrl from '@/assets/avatars/bun.png'
import bunsUrl from '@/assets/avatars/buns.png'
import catUrl from '@/assets/avatars/cat.png'
import curlsUrl from '@/assets/avatars/curls.png'
import glassesUrl from '@/assets/avatars/glasses.png'
import monsterUrl from '@/assets/avatars/monster.png'
import robotUrl from '@/assets/avatars/robot.png'
import type { Persona } from '@/lib/preferences'

// The brand's light colors (the `--brand-*` ones in index.css) as plain
// values, because a picked one is saved in the profile.
const APRICOT = '#e5955a'
const CORNFLOWER = '#a0b4db'
const PAPER = '#f1ece2'
const SAGE = '#ced99d'

// The colors offered behind a character, before "any other color".
export const AVATAR_COLORS = [
  { hex: SAGE, labelKey: 'avatarPicker.colors.sage' },
  { hex: APRICOT, labelKey: 'avatarPicker.colors.apricot' },
  { hex: CORNFLOWER, labelKey: 'avatarPicker.colors.cornflower' },
  { hex: PAPER, labelKey: 'avatarPicker.colors.paper' },
]

// `imageUrl` is the character cut out, without a background; `color` is what
// it stands on (see PersonaAvatar). The ids are saved in people's profiles, so
// they keep the names of the first set of drawings.
type PersonaOption = { color: string; id: Persona; imageUrl: string; labelKey: string }

const DEFAULT_PERSONA: PersonaOption = {
  color: SAGE,
  id: 'course-boy',
  imageUrl: glassesUrl,
  labelKey: 'personas.glasses',
}

export const PERSONAS: PersonaOption[] = [
  { color: PAPER, id: 'course-monster', imageUrl: monsterUrl, labelKey: 'personas.monster' },
  { color: APRICOT, id: 'course-bot', imageUrl: robotUrl, labelKey: 'personas.robot' },
  { color: CORNFLOWER, id: 'course-girl', imageUrl: bunUrl, labelKey: 'personas.bun' },
  DEFAULT_PERSONA,
  { color: APRICOT, id: 'course-curls', imageUrl: curlsUrl, labelKey: 'personas.curls' },
  { color: SAGE, id: 'course-buns', imageUrl: bunsUrl, labelKey: 'personas.longHair' },
  { color: CORNFLOWER, id: 'course-cat', imageUrl: catUrl, labelKey: 'personas.cat' },
]

export function getPersona(persona: Persona | null | undefined): PersonaOption {
  return PERSONAS.find((option) => option.id === persona) ?? DEFAULT_PERSONA
}
