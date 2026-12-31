import { Directory, File, Paths } from "expo-file-system";
import { useSyncExternalStore } from "react";

import { type ProfileAvatar } from "@znamo/profile/avatar";
import { createProfileId, parseProfileFile, PROFILE_FOLDER_PATTERN, type ProfileFile, type UserRole } from "@znamo/profile/profile";

import { documentPath } from "./paths";

// The people using this device (SLJ-272). Everything the app keeps for one is
// in one folder, laid out like the desktop's (SLJ-57):
//
//   profiles/last.json   whose profile opens at the next start
//
//   profiles/<slug>-<16 characters>/
//     profile.json       name, avatar (@znamo/profile, the desktop's format)
//     avatar.webp        their own picture, if they added one
//     preferences.json   student or teacher
//     course-progress.json   what they've done and starred (src/lib/progress.ts)
//     courses/ programs/ p2p/ p2p-gated/ p2p-boards/
//
// One is open at a time. Going from one to another also stops the P2P worker
// and the downloads: src/lib/switch-profile.ts, which screens use.

export type Profile = {
  avatarColor: string | null;
  id: string;
  name: string;
  persona: ProfileAvatar["persona"];
  // The address of their own picture (avatar.webp), if they added one.
  picture: string | null;
  role: UserRole;
};

const PICTURE_FILE = "avatar.webp";
const LAST_FILE = "last.json";

// What versions before profiles kept directly in the documents folder.
const DATA_BEFORE_PROFILES = ["courses", "programs", "p2p", "p2p-gated", "p2p-boards"];

const profilesFolder = () => new Directory(Paths.document, "profiles");

let current: Profile | null = null;
// Everyone's, oldest first; read again whenever one opens, closes or changes.
let everyone: Profile[] = [];
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function changed(): void {
  everyone = readProfiles();
  for (const listener of listeners) listener();
}

// The open profile, or null while nobody's is (the first start, or "Who's
// learning?").
export function useProfile(): Profile | null {
  return useSyncExternalStore(subscribe, () => current);
}

export function useProfiles(): Profile[] {
  return useSyncExternalStore(subscribe, () => everyone);
}

// A folder of the open profile, as a plain path. Only once there's a profile:
// nothing personal may be stored outside one.
export function profilePath(name: string): string {
  if (!current) throw new Error("No profile is open");
  return `${documentPath()}/profiles/${current.id}/${name}`;
}

// A small file of the open profile: null when there's none yet.
export function readProfileFile(name: string): string | null {
  return readText(currentFolder(), name);
}

export function writeProfileFile(name: string, text: string): void {
  writeText(currentFolder(), name, text);
}

function currentFolder(): Directory {
  if (!current) throw new Error("No profile is open");
  return new Directory(profilesFolder(), current.id);
}

// Opens the profile used last, if it wasn't logged out. Called once, before the
// first screen, so it reads synchronously.
export function openLastProfile(): void {
  if (current) return;
  everyone = readProfiles();
  const last = readLast();
  // Nothing noted (a version from before there could be several): the only one.
  const id = last === undefined && everyone.length === 1 ? everyone[0].id : last;
  if (everyone.some((profile) => profile.id === id)) openProfile(id as string);
}

export function openProfile(id: string): void {
  const profile = readProfiles().find((one) => one.id === id);
  if (!profile) throw new Error("This profile is gone");
  adoptDataBeforeProfiles(new Directory(profilesFolder(), id));
  writeLast(id);
  current = profile;
  changed();
}

// `ask`: at the next start too, ask who's learning (Log out). Without it that
// start opens this profile again, unless another was opened meanwhile.
export function closeProfile({ ask }: { ask: boolean }): void {
  if (!current) return;
  if (ask) writeLast(null);
  current = null;
  changed();
}

export function createProfile({ avatarColor, id, name, persona, picture, role }: Profile): void {
  const folder = new Directory(profilesFolder(), id);
  folder.create({ idempotent: true, intermediates: true });
  const file: ProfileFile = { avatarColor, createdAt: new Date().toISOString(), name, persona };
  writeText(folder, "preferences.json", JSON.stringify({ role }, null, 2));
  if (picture) copyPicture(picture, folder);
  // Last: a folder without it isn't a profile, so stopping halfway leaves
  // the setup to start again rather than half a person.
  writeText(folder, "profile.json", JSON.stringify(file, null, 2));
  openProfile(id);
}

// The open profile's own name and looks. Its id, and so its folder, stays.
export function updateProfile({ avatarColor, name, persona, picture }: Pick<Profile, "avatarColor" | "name" | "persona" | "picture">): void {
  if (!current) throw new Error("No profile is open");
  const folder = new Directory(profilesFolder(), current.id);
  const saved = parseProfileFile(readText(folder, "profile.json") ?? "");
  if (!saved) throw new Error("This profile is gone");
  if (picture && picture !== current.picture) copyPicture(picture, folder);
  const file: ProfileFile = { avatarColor, createdAt: saved.createdAt, name, persona };
  writeText(folder, "profile.json", JSON.stringify(file, null, 2));
  current = readProfile(folder)?.profile ?? current;
  changed();
}

// Copied beside the old one first, then renamed into place.
function copyPicture(address: string, folder: Directory): void {
  const temporary = new File(folder, `${PICTURE_FILE}.tmp`);
  new File(address).copySync(temporary, { overwrite: true });
  temporary.moveSync(new File(folder, PICTURE_FILE), { overwrite: true });
}

// The folder's random part only has to differ between profiles; it guards
// nothing, so Math.random will do (Hermes has no crypto.getRandomValues).
export function newProfileId(name: string): string {
  return createProfileId(name, (length) => Uint8Array.from({ length }, () => Math.floor(Math.random() * 256)));
}

// Courses imported before the phone had profiles become this person's. Each
// folder moves by a rename, all at once, and any that's left is moved at the
// next start, so being stopped in between loses nothing. It has to be a
// rename and not a copy: the P2P store refuses to open as a copy of itself.
function adoptDataBeforeProfiles(folder: Directory): void {
  for (const name of DATA_BEFORE_PROFILES) {
    const before = new Directory(Paths.document, name);
    const target = new Directory(folder, name);
    if (before.exists && !target.exists) before.moveSync(target);
  }
}

function readProfiles(): Profile[] {
  if (!profilesFolder().exists) return [];
  return profilesFolder()
    .list()
    .flatMap((entry) => (entry instanceof Directory ? (readProfile(entry) ?? []) : []))
    .sort((left, right) => left.createdAt.localeCompare(right.createdAt))
    .map(({ profile }) => profile);
}

// The profile to open at the next start: null to ask, undefined if nothing
// (readable) says.
function readLast(): string | null | undefined {
  try {
    const { id } = JSON.parse(readText(profilesFolder(), LAST_FILE) ?? "") as { id?: unknown };
    return typeof id === "string" || id === null ? id : undefined;
  } catch {
    return undefined;
  }
}

function writeLast(id: string | null): void {
  writeText(profilesFolder(), LAST_FILE, JSON.stringify({ id }));
}

function readProfile(folder: Directory): { createdAt: string; profile: Profile } | null {
  if (!PROFILE_FOLDER_PATTERN.test(folder.name)) return null;
  const file = parseProfileFile(readText(folder, "profile.json") ?? "");
  if (!file) return null;
  const picture = new File(folder, PICTURE_FILE);
  return {
    createdAt: file.createdAt,
    profile: { avatarColor: file.avatarColor, id: folder.name, name: file.name, persona: file.persona, picture: pictureAddress(picture), role: readRole(folder) },
  };
}

// With when it was saved: the system keeps pictures by their address, and would
// go on showing the old one after it's replaced.
function pictureAddress(picture: File): string | null {
  return picture.exists ? `${picture.uri}?v=${picture.modificationTime ?? 0}` : null;
}

function readRole(folder: Directory): UserRole {
  try {
    return (JSON.parse(readText(folder, "preferences.json") ?? "") as { role?: unknown }).role === "teacher" ? "teacher" : "student";
  } catch {
    return "student";
  }
}

function readText(folder: Directory, name: string): string | null {
  const file = new File(folder, name);
  return file.exists ? file.textSync() : null;
}

// Written beside it first, then renamed into place, so a file is never half
// written.
function writeText(folder: Directory, name: string, text: string): void {
  const temporary = new File(folder, `${name}.tmp`);
  temporary.create({ overwrite: true });
  temporary.writeSync(text);
  temporary.moveSync(new File(folder, name), { overwrite: true });
}
