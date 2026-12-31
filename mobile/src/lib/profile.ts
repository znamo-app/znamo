import { Directory, File, Paths } from "expo-file-system";
import { useSyncExternalStore } from "react";

import { type ProfileAvatar } from "@znamo/profile/avatar";
import { createProfileId, parseProfileFile, PROFILE_FOLDER_PATTERN, type ProfileFile, type UserRole } from "@znamo/profile/profile";

import { documentPath } from "./paths";

// The person using the phone (SLJ-272). Everything the app keeps for them is
// in one folder, laid out like the desktop's (SLJ-57):
//
//   profiles/<slug>-<16 characters>/
//     profile.json       name, avatar (@znamo/profile, the desktop's format)
//     avatar.webp        their own picture, if they added one
//     preferences.json   student or teacher
//     courses/ programs/ p2p/ p2p-gated/ p2p-boards/
//
// One profile per phone: a phone has one owner, unlike a school's computer.
// The folder is there so more could come later without moving anything.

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

// What versions before profiles kept directly in the documents folder.
const DATA_BEFORE_PROFILES = ["courses", "programs", "p2p", "p2p-gated", "p2p-boards"];

const profilesFolder = () => new Directory(Paths.document, "profiles");

let current: Profile | null = null;
const listeners = new Set<() => void>();

// The open profile, or null before the first start's setup.
export function useProfile(): Profile | null {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => current,
  );
}

// A folder of the open profile, as a plain path. Only once there's a profile:
// nothing personal may be stored outside one.
export function profilePath(name: string): string {
  if (!current) throw new Error("No profile is open");
  return `${documentPath()}/profiles/${current.id}/${name}`;
}

// Opens the phone's profile, if it has been set up. Called once, before the
// first screen, so it reads synchronously.
export function openProfile(): void {
  if (current || !profilesFolder().exists) return;
  const found = profilesFolder()
    .list()
    .flatMap((entry) => (entry instanceof Directory ? (readProfile(entry) ?? []) : []))
    // Never more than one today; if there were, the oldest is the owner's.
    .sort((left, right) => left.createdAt.localeCompare(right.createdAt))[0];
  if (found) open(found.profile);
}

export function createProfile({ avatarColor, id, name, persona, picture, role }: Profile): void {
  const folder = new Directory(profilesFolder(), id);
  folder.create({ idempotent: true, intermediates: true });
  const file: ProfileFile = { avatarColor, createdAt: new Date().toISOString(), name, persona };
  writeText(folder, "preferences.json", JSON.stringify({ role }, null, 2));
  const ownPicture = new File(folder, PICTURE_FILE);
  if (picture) new File(picture).copySync(ownPicture, { overwrite: true });
  // Last: a folder without it isn't a profile, so stopping halfway leaves
  // the setup to start again rather than half a person.
  writeText(folder, "profile.json", JSON.stringify(file, null, 2));
  open({ avatarColor, id, name, persona, picture: picture && ownPicture.uri, role });
}

// The folder's random part only has to differ between profiles; it guards
// nothing, so Math.random will do (Hermes has no crypto.getRandomValues).
export function newProfileId(name: string): string {
  return createProfileId(name, (length) => Uint8Array.from({ length }, () => Math.floor(Math.random() * 256)));
}

function open(profile: Profile): void {
  adoptDataBeforeProfiles(new Directory(profilesFolder(), profile.id));
  current = profile;
  for (const listener of listeners) listener();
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

function readProfile(folder: Directory): { createdAt: string; profile: Profile } | null {
  if (!PROFILE_FOLDER_PATTERN.test(folder.name)) return null;
  const file = parseProfileFile(readText(folder, "profile.json") ?? "");
  if (!file) return null;
  const picture = new File(folder, PICTURE_FILE);
  return {
    createdAt: file.createdAt,
    profile: { avatarColor: file.avatarColor, id: folder.name, name: file.name, persona: file.persona, picture: picture.exists ? picture.uri : null, role: readRole(folder) },
  };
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
