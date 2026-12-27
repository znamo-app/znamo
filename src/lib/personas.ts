import courseBotUrl from '@/assets/course-bot-icon.png'
import courseBoyUrl from '@/assets/course-boy-icon.png'
import courseGirlUrl from '@/assets/course-girl-icon.png'
import courseMonsterUrl from '@/assets/course-monster-icon.png'
import type { Persona } from '@/lib/preferences'

// `imageUrl` is the character cut out, without a background; `color` is what
// it stands on (see PersonaAvatar).
type PersonaOption = { color: string; id: Persona; imageUrl: string; labelKey: string }

const DEFAULT_PERSONA: PersonaOption = {
  color: 'var(--brand-sage)',
  id: 'course-boy',
  imageUrl: courseBoyUrl,
  labelKey: 'personas.courseBoy',
}

export const PERSONAS: PersonaOption[] = [
  DEFAULT_PERSONA,
  { color: 'var(--brand-apricot)', id: 'course-girl', imageUrl: courseGirlUrl, labelKey: 'personas.courseGirl' },
  { color: 'var(--brand-cornflower)', id: 'course-bot', imageUrl: courseBotUrl, labelKey: 'personas.courseBot' },
  { color: 'var(--brand-paper)', id: 'course-monster', imageUrl: courseMonsterUrl, labelKey: 'personas.courseMonster' },
]

export function getPersona(persona: Persona | null | undefined): PersonaOption {
  return PERSONAS.find((option) => option.id === persona) ?? DEFAULT_PERSONA
}
