import { AVATAR_COLORS, INK, getCharacter } from '@/lib/personas'
import type { Persona } from '@/lib/preferences'
import { contrastRatio } from '@/lib/program-theme'

// How a profile looks: one of the characters or the initials of its name, on a
// color, or the person's own picture. Only ever shown on this computer.
export type ProfileAvatar = {
  // `#rrggbb`, or null for the character's (or the initials') own color.
  color: string | null
  // The profile's name, for the initials.
  name: string
  // Null (still in onboarding) looks like 'initials'.
  persona: Persona | null
  // The person's picture as a `data:` address. Kept while a character is
  // picked, so they can go back to it.
  picture: string | null
  profileId: string
}

// The color behind the avatar when none was picked. The initials get one of
// the four by the profile's id, whose characters are random: so it varies
// between profiles, and stays the same for each.
export function defaultAvatarColor({ persona, profileId }: Pick<ProfileAvatar, 'persona' | 'profileId'>): string {
  const sum = [...profileId].reduce((total, character) => total + character.charCodeAt(0), 0)
  return getCharacter(persona)?.color ?? AVATAR_COLORS[sum % AVATAR_COLORS.length].hex
}

// The letters' color on it: the brand's dark green, or white if that reads better.
export function initialsColor(background: string): string {
  return contrastRatio(INK, background) >= contrastRatio('#ffffff', background) ? INK : '#ffffff'
}

const graphemes = (text: string) => [...new Intl.Segmenter().segment(text)].map(({ segment }) => segment)

// "Ana Petrović" → "AP", "Ana" → "AN", "★Ana★" → "AN", "😺" → "😺".
export function nameInitials(name: string): string {
  const words = name
    .split(/\s+/)
    .map((word) => graphemes(word).filter((character) => /[\p{L}\p{N}]/u.test(character)))
    .filter((word) => word.length > 0)
  if (words.length === 0) return graphemes(name.trim())[0] ?? ''

  const letters = words.length === 1 ? words[0].slice(0, 2) : [words[0][0], words[words.length - 1][0]]
  return letters.join('').toUpperCase()
}

const PICTURE_SIZE = 512
export const PICTURE_TYPES = 'image/png,image/jpeg,image/webp'

// A picked file as the picture the profile keeps: the middle square of it,
// small, and drawn again, so nothing else in the file (where a photo was
// taken, for one) is kept. Throws if it isn't a picture.
export async function prepareAvatarPicture(file: Blob): Promise<string> {
  const image = await createImageBitmap(file)
  try {
    const side = Math.min(image.width, image.height)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = PICTURE_SIZE
    const context = canvas.getContext('2d')
    if (!context) throw new Error('No canvas')
    context.imageSmoothingQuality = 'high'
    context.drawImage(
      image,
      (image.width - side) / 2,
      (image.height - side) / 2,
      side,
      side,
      0,
      0,
      PICTURE_SIZE,
      PICTURE_SIZE,
    )
    return canvas.toDataURL('image/webp', 0.9)
  } finally {
    image.close()
  }
}
