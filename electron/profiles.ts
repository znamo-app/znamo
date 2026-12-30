// Profile folders (SLJ-57). The app's data folder (`baseDir`, Electron's
// userData, or `--user-data-dir`) holds:
//
//   profiles/<slug>-<16 chars>/   one per person: profile.json, plus everything
//                                 the app keeps (courses/, p2p/, stores…)
//   profiles.json                 { lastUsedId }
//   (and launcher/, browser/: see profile-context.ts)
//
// The folders are the truth: the list comes from scanning profiles/, so it
// can't drift from what's on disk. A profile's folder name is its id and never
// changes; renaming only edits profile.json.

import { randomBytes } from 'node:crypto'
import fs from 'node:fs'
import { rm } from 'node:fs/promises'
import path from 'node:path'

import type { Persona } from '../src/lib/preferences'
import {
  checkProfileName,
  createProfileId,
  PROFILE_FOLDER_PATTERN,
  type ProfileSummary,
} from '../src/lib/profiles'

const PERSONAS: readonly Persona[] = ['course-boy', 'course-girl', 'course-bot', 'course-monster', 'course-curls', 'course-buns', 'course-cat', 'picture', 'initials']
const MAX_CREATE_ATTEMPTS = 5
// The person's own picture, made small by the window before it gets here.
const PICTURE_FILE = 'avatar.webp'
const PICTURE_PREFIX = 'data:image/webp;base64,'
const MAX_PICTURE_BYTES = 1024 * 1024

type ProfileFile = { avatarColor?: string | null; createdAt: string; name: string; persona?: Persona | null }

export function isAvatarColor(value: unknown): value is string {
  return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)
}

export function profilesRoot(baseDir: string): string {
  return path.join(baseDir, 'profiles')
}

export function profileDir(baseDir: string, id: string): string {
  if (!PROFILE_FOLDER_PATTERN.test(id)) {
    throw new Error(`Invalid profile id "${id}"`)
  }
  return path.join(profilesRoot(baseDir), id)
}

function readProfile(baseDir: string, id: string): ProfileSummary | null {
  if (!PROFILE_FOLDER_PATTERN.test(id)) return null
  try {
    const file = JSON.parse(fs.readFileSync(path.join(profileDir(baseDir, id), 'profile.json'), 'utf8')) as Partial<ProfileFile>
    if (typeof file.name !== 'string' || typeof file.createdAt !== 'string') return null
    return {
      avatarColor: isAvatarColor(file.avatarColor) ? file.avatarColor : null,
      createdAt: file.createdAt,
      id,
      name: file.name,
      persona: PERSONAS.includes(file.persona as Persona) ? (file.persona as Persona) : null,
      picture: readPicture(baseDir, id),
    }
  } catch {
    return null
  }
}

function readPicture(baseDir: string, id: string): string | null {
  try {
    return PICTURE_PREFIX + fs.readFileSync(path.join(profileDir(baseDir, id), PICTURE_FILE)).toString('base64')
  } catch {
    return null
  }
}

function readLastUsedId(baseDir: string): string | null {
  try {
    const { lastUsedId } = JSON.parse(fs.readFileSync(path.join(baseDir, 'profiles.json'), 'utf8'))
    return typeof lastUsedId === 'string' ? lastUsedId : null
  } catch {
    return null
  }
}

function writeJsonAtomic(filePath: string, value: unknown): void {
  writeFileAtomic(filePath, JSON.stringify(value, null, 2))
}

function writeFileAtomic(filePath: string, content: string | Buffer): void {
  const tempPath = `${filePath}.tmp-${process.pid}`
  fs.writeFileSync(tempPath, content)
  fs.renameSync(tempPath, filePath)
}

// Every profile, the last used first, then the newest. Synchronous: the
// choice is made before the app is ready (see profile-context.ts).
export function listProfiles(baseDir: string): ProfileSummary[] {
  let names: string[] = []
  try {
    names = fs.readdirSync(profilesRoot(baseDir))
  } catch {
    return []
  }

  const lastUsedId = readLastUsedId(baseDir)
  return names
    .map((name) => readProfile(baseDir, name))
    .filter((profile): profile is ProfileSummary => profile !== null)
    .sort((left, right) =>
      left.id === lastUsedId ? -1 : right.id === lastUsedId ? 1 : right.createdAt.localeCompare(left.createdAt),
    )
}

export function setLastUsedProfile(baseDir: string, id: string): void {
  writeJsonAtomic(path.join(baseDir, 'profiles.json'), { lastUsedId: id })
}

// A new profile: its folder first (a non-recursive mkdir fails with EEXIST
// rather than reuse one, so a clash, practically impossible with 16 random
// characters, just draws another id), then profile.json.
export function createProfile(
  baseDir: string,
  input: { name: string },
  { now = () => new Date(), random = (length: number) => new Uint8Array(randomBytes(length)) } = {},
): ProfileSummary {
  const check = checkProfileName(input.name)
  if (!check.ok) {
    throw new Error(check.problem === 'empty' ? 'Enter a name' : 'The name is too long')
  }

  fs.mkdirSync(profilesRoot(baseDir), { recursive: true })

  for (let attempt = 0; attempt < MAX_CREATE_ATTEMPTS; attempt += 1) {
    const id = createProfileId(check.name, random)
    try {
      fs.mkdirSync(profileDir(baseDir, id))
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'EEXIST') continue
      throw error
    }

    const profile: ProfileFile = { createdAt: now().toISOString(), name: check.name, persona: null }
    writeJsonAtomic(path.join(profileDir(baseDir, id), 'profile.json'), profile)
    return { ...profile, avatarColor: null, id, persona: null, picture: null }
  }

  throw new Error('Could not create a profile folder')
}

// Keeps profile.json in step with the profile's own preferences (the name
// typed in onboarding, the persona and color picked), for the picker.
export function updateProfile(
  baseDir: string,
  id: string,
  patch: { avatarColor?: string | null; name?: string; persona?: Persona | null },
): void {
  const current = readProfile(baseDir, id)
  if (!current) return

  // A name that breaks the rules (empty, too long) is ignored, not stored.
  const check = patch.name === undefined ? null : checkProfileName(patch.name)
  const name = check?.ok ? check.name : current.name

  writeJsonAtomic(path.join(profileDir(baseDir, id), 'profile.json'), {
    avatarColor: patch.avatarColor === undefined ? current.avatarColor : patch.avatarColor,
    createdAt: current.createdAt,
    name,
    persona: patch.persona === undefined ? current.persona : patch.persona,
  } satisfies ProfileFile)
}

// Keeps the person's own picture in their folder. `picture` is a `data:`
// address of a WebP file, the only format the window makes.
export function setProfilePicture(baseDir: string, id: string, picture: string): void {
  if (typeof picture !== 'string' || !picture.startsWith(PICTURE_PREFIX)) throw new Error('Not a WebP picture')

  const bytes = Buffer.from(picture.slice(PICTURE_PREFIX.length), 'base64')
  if (bytes.length > MAX_PICTURE_BYTES) throw new Error('The picture is too large')
  if (bytes.toString('latin1', 0, 4) !== 'RIFF' || bytes.toString('latin1', 8, 12) !== 'WEBP') {
    throw new Error('Not a WebP picture')
  }
  writeFileAtomic(path.join(profileDir(baseDir, id), PICTURE_FILE), bytes)
}

// Removes a profile's folder and everything in it (SLJ-61). The caller closes
// the profile first (its stores, and the P2P worker that holds files open in
// it). Retries a file still busy for a moment (Windows). The last used
// profile is forgotten if it was this one, so the next start doesn't look
// for it.
export async function removeProfile(baseDir: string, id: string): Promise<void> {
  await rm(profileDir(baseDir, id), { force: true, maxRetries: 5, recursive: true, retryDelay: 200 })
  if (readLastUsedId(baseDir) === id) {
    writeJsonAtomic(path.join(baseDir, 'profiles.json'), { lastUsedId: null })
  }
}

export type StartupChoice = { kind: 'profile'; profile: ProfileSummary } | { kind: 'launcher' }

// Which profile the app opens at start:
// - `--profile=<id>`, if it exists (tests, development);
// - exactly one profile: that one;
// - none or several: the launcher (the name screen or the picker).
export function chooseStartupProfile(baseDir: string, argv: readonly string[]): StartupChoice {
  const profiles = listProfiles(baseDir)
  const requested = argv.find((arg) => arg.startsWith('--profile='))?.slice('--profile='.length)

  if (requested) {
    const profile = profiles.find((candidate) => candidate.id === requested)
    if (profile) return { kind: 'profile', profile }
  }

  if (profiles.length !== 1) {
    return { kind: 'launcher' }
  }

  return { kind: 'profile', profile: profiles[0] }
}
