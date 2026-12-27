import bunUrl from '@/assets/avatars/bun.png'
import bunsUrl from '@/assets/avatars/buns.png'
import catUrl from '@/assets/avatars/cat.png'
import curlsUrl from '@/assets/avatars/curls.png'
import glassesUrl from '@/assets/avatars/glasses.png'
import monsterUrl from '@/assets/avatars/monster.png'
import robotUrl from '@/assets/avatars/robot.png'
import type { Persona } from '@/lib/preferences'

// `imageUrl` is the character cut out, without a background; `color` is what
// it stands on (see PersonaAvatar). The ids are saved in people's profiles, so
// they keep the names of the first set of drawings.
type PersonaOption = { color: string; id: Persona; imageUrl: string; labelKey: string }

const DEFAULT_PERSONA: PersonaOption = {
  color: 'var(--brand-sage)',
  id: 'course-boy',
  imageUrl: glassesUrl,
  labelKey: 'personas.glasses',
}

export const PERSONAS: PersonaOption[] = [
  { color: 'var(--brand-paper)', id: 'course-monster', imageUrl: monsterUrl, labelKey: 'personas.monster' },
  { color: 'var(--brand-apricot)', id: 'course-bot', imageUrl: robotUrl, labelKey: 'personas.robot' },
  { color: 'var(--brand-cornflower)', id: 'course-girl', imageUrl: bunUrl, labelKey: 'personas.bun' },
  DEFAULT_PERSONA,
  { color: 'var(--brand-apricot)', id: 'course-curls', imageUrl: curlsUrl, labelKey: 'personas.curls' },
  { color: 'var(--brand-sage)', id: 'course-buns', imageUrl: bunsUrl, labelKey: 'personas.longHair' },
  { color: 'var(--brand-cornflower)', id: 'course-cat', imageUrl: catUrl, labelKey: 'personas.cat' },
]

export function getPersona(persona: Persona | null | undefined): PersonaOption {
  return PERSONAS.find((option) => option.id === persona) ?? DEFAULT_PERSONA
}
