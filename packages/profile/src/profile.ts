// Profiles (SLJ-57): one folder per person, each with its own courses,
// publisher identity, sharing state and preferences. These are the rules every
// app shares: what a name may be, what the folder is called and what its
// profile.json holds. Each app keeps the folders itself (the desktop's are in
// electron/profiles.ts).

import { countCharacters } from "@znamo/course/characters";

import { isAvatarColor, isPersona, type Persona } from "./avatar";

export const MAX_PROFILE_NAME_LENGTH = 40;
// Lowercase letters and digits only, so case-insensitive filesystems can never
// hold two folders that differ only in case.
export const PROFILE_ID_ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";
export const PROFILE_ID_LENGTH = 16;
const MAX_SLUG_LENGTH = 24;
// "<slug>-<16 characters>": what a profile folder (and its id) looks like.
// Anything else from outside (a command-line argument) is refused.
export const PROFILE_FOLDER_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*-[a-z0-9]{16}$/;

export type UserRole = "student" | "teacher";

export type ProfileSummary = {
  createdAt: string;
  // The folder name: "<slug>-<16 random characters>". Never changes.
  id: string;
  // As the person typed it ("Ana Petrović", "★Ana★", "😺").
  name: string;
  persona: Persona | null;
  // The color behind its character (`#rrggbb`), or null for the character's own.
  avatarColor: string | null;
  // The person's own picture, as a `data:` address, if they added one.
  picture: string | null;
};

export type ProfileNameCheck = { name: string; ok: true } | { ok: false; problem: "empty" | "tooLong" };

// Any characters are fine (symbols, emoji, Cyrillic): it's the person's own
// label. Trimmed; not empty; at most 40 characters as people count them.
export function checkProfileName(input: string): ProfileNameCheck {
  const name = input.trim();
  if (!name) return { ok: false, problem: "empty" };
  if (countCharacters(name) > MAX_PROFILE_NAME_LENGTH) return { ok: false, problem: "tooLong" };
  return { name, ok: true };
}

// Serbian and Russian Cyrillic, to Latin, for a readable folder name.
const CYRILLIC: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", ђ: "dj", е: "e", ё: "e", ж: "z", з: "z", и: "i", й: "j",
  ј: "j", к: "k", л: "l", љ: "lj", м: "m", н: "n", њ: "nj", о: "o", п: "p", р: "r", с: "s", т: "t",
  ћ: "c", у: "u", ф: "f", х: "h", ц: "c", ч: "c", џ: "dz", ш: "s", щ: "sc", ъ: "", ы: "y", ь: "",
  э: "e", ю: "ju", я: "ja",
};

// The readable part of a profile folder: lowercase ASCII letters and digits
// joined by "-". Diacritics are dropped (č → c), "đ" becomes "dj", Cyrillic is
// transliterated, anything else goes. Nothing left ("##$$%") → "profile".
// Windows' reserved names (CON, PRN…) can't come out as a whole folder name,
// because the random id is always appended.
export function slugifyProfileName(name: string): string {
  const latin = [...name.toLowerCase()]
    .map((character) => CYRILLIC[character] ?? (character === "đ" ? "dj" : character))
    .join("")
    .normalize("NFKD")
    .replace(/\p{M}/gu, "");
  const slug = latin
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, MAX_SLUG_LENGTH)
    .replace(/-+$/g, "");

  return slug || "profile";
}

// A new profile's folder name, from 16 random characters (`random`: bytes,
// e.g. crypto.getRandomValues; injectable for tests).
export function createProfileId(name: string, random: (length: number) => Uint8Array): string {
  const bytes = random(PROFILE_ID_LENGTH);
  const suffix = [...bytes].map((byte) => PROFILE_ID_ALPHABET[byte % PROFILE_ID_ALPHABET.length]).join("");
  return `${slugifyProfileName(name)}-${suffix}`;
}

// ─── profile.json ───────────────────────────────────────────────────────────

export type ProfileFile = { avatarColor?: string | null; createdAt: string; name: string; persona?: Persona | null };

// What a profile.json says, or null if it isn't one. A color or character this
// version doesn't know is left out, never a reason to lose the profile.
export function parseProfileFile(text: string): Required<ProfileFile> | null {
  try {
    const file = JSON.parse(text) as Partial<ProfileFile> | null;
    if (typeof file?.name !== "string" || typeof file.createdAt !== "string") return null;
    return {
      avatarColor: isAvatarColor(file.avatarColor) ? file.avatarColor : null,
      createdAt: file.createdAt,
      name: file.name,
      persona: isPersona(file.persona) ? file.persona : null,
    };
  } catch {
    return null;
  }
}
