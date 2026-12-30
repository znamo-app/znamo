import { describe, expect, it } from 'vitest'

import { defaultAvatarColor, initialsColor, nameInitials } from '@/lib/avatar'
import { AVATAR_COLORS } from '@/lib/personas'

describe('nameInitials', () => {
  it.each([
    ['Ana Petrović', 'AP'],
    ['Ana Marija Petrović', 'AP'],
    ['ana', 'AN'],
    ['Ђорђе', 'ЂО'],
    ['★Ana★', 'AN'],
    ['X', 'X'],
    ['Room 7', 'R7'],
    ['😺', '😺'],
    ['', ''],
  ])('%s → %s', (name, initials) => expect(nameInitials(name)).toBe(initials))
})

describe('avatar colors', () => {
  it("gives a profile's initials one of the four, always the same, and a character its own", () => {
    const profile = { persona: null, profileId: 'ana-aaaaaaaaaaaaaaaa' }
    const color = defaultAvatarColor(profile)
    expect(AVATAR_COLORS.map((option) => option.hex)).toContain(color)
    expect(defaultAvatarColor({ ...profile, persona: 'initials' })).toBe(color)
    expect(defaultAvatarColor({ ...profile, profileId: 'ana-aaaaaaaaaaaaaaab' })).not.toBe(color)
    expect(defaultAvatarColor({ ...profile, persona: 'course-monster' })).toBe('#f1ece2')
  })

  it('writes the letters light on a dark color', () => {
    expect(initialsColor('#ced99d')).toBe('#2f4438')
    expect(initialsColor('#1b2a5c')).toBe('#ffffff')
  })
})
