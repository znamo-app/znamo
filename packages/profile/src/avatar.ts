import { splitCharacters } from "@znamo/course/characters";

import { contrastRatio } from "./color";

// How a profile looks: one of the characters or the initials of its name, on a
// color, or the person's own picture. Only ever shown on this device. The
// characters' drawings belong to each app, which loads images its own way.

// The brand's light colors (the `--brand-*` ones in src/index.css) as plain
// values, because a picked one is saved in the profile.
const APRICOT = "#e5955a";
const CORNFLOWER = "#a0b4db";
const PAPER = "#f1ece2";
const SAGE = "#ced99d";
// Forest, for letters on them.
const INK = "#2f4438";

// The colors offered behind a character. Each app names them in its words.
export const AVATAR_COLORS = [
  { hex: SAGE, id: "sage" },
  { hex: APRICOT, id: "apricot" },
  { hex: CORNFLOWER, id: "cornflower" },
  { hex: PAPER, id: "paper" },
] as const;

// The characters, in the order they're offered, each with the color it stands
// on until another is picked. The ids are saved in people's profiles, so they
// keep the names of the first set of drawings.
export const CHARACTERS = [
  { color: PAPER, id: "course-monster" },
  { color: APRICOT, id: "course-bot" },
  { color: CORNFLOWER, id: "course-girl" },
  { color: SAGE, id: "course-boy" },
  { color: APRICOT, id: "course-curls" },
  { color: SAGE, id: "course-buns" },
  { color: CORNFLOWER, id: "course-cat" },
] as const;

export type AvatarColorId = (typeof AVATAR_COLORS)[number]["id"];
export type CharacterId = (typeof CHARACTERS)[number]["id"];

// One of the characters, the person's own picture (`avatar.webp` in the
// profile's folder), or the initials of the profile's name.
export type Persona = CharacterId | "picture" | "initials";

export type ProfileAvatar = {
  // `#rrggbb`, or null for the character's (or the initials') own color.
  color: string | null;
  // The profile's name, for the initials.
  name: string;
  // Null (still in onboarding) looks like "initials".
  persona: Persona | null;
  // The person's picture as a `data:` address. Kept while a character is
  // picked, so they can go back to it.
  picture: string | null;
  profileId: string;
};

export function isPersona(value: unknown): value is Persona {
  return value === "picture" || value === "initials" || CHARACTERS.some(({ id }) => id === value);
}

export function isAvatarColor(value: unknown): value is string {
  return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
}

// The color behind the avatar when none was picked. The initials get one of
// the four by the profile's id, whose characters are random: so it varies
// between profiles, and stays the same for each.
export function defaultAvatarColor({ persona, profileId }: Pick<ProfileAvatar, "persona" | "profileId">): string {
  const sum = [...profileId].reduce((total, character) => total + character.charCodeAt(0), 0);
  return CHARACTERS.find(({ id }) => id === persona)?.color ?? AVATAR_COLORS[sum % AVATAR_COLORS.length].hex;
}

// The letters' color on it: the brand's dark green, or white if that reads better.
export function initialsColor(background: string): string {
  return contrastRatio(INK, background) >= contrastRatio("#ffffff", background) ? INK : "#ffffff";
}

// "Ana Petrović" → "AP", "Ana" → "AN", "★Ana★" → "AN", "😺" → "😺".
export function nameInitials(name: string): string {
  const words = name
    .split(/\s+/)
    .map((word) => splitCharacters(word).filter((character) => /[\p{L}\p{N}]/u.test(character)))
    .filter((word) => word.length > 0);
  if (words.length === 0) return splitCharacters(name.trim())[0] ?? "";

  const letters = words.length === 1 ? words[0].slice(0, 2) : [words[0][0], words[words.length - 1][0]];
  return letters.join("").toUpperCase();
}
