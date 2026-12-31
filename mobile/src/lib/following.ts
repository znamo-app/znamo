import { channelItemIds } from "@znamo/course/channel-contents";
import { createProgramFollowing, type FollowedProgram, type ProgramFollowing } from "@znamo/course/program-following";
import { isValidProgramId } from "@znamo/course/program-package";
import { readProgramManifest, readProgramSource } from "@znamo/course/program-reader";
import { Directory } from "expo-file-system";
import { useEffect, useRef } from "react";

import { phoneCourseFiles as files } from "./course-files";
import { profilePath, readProfileFile, writeProfileFile } from "./profile";
import { checkUpdate, downloadUpdate, followDrive, onDriveChanged, startWorker, stopFollowingDrive } from "./worker";

// The channels and programs this person follows (SLJ-279, SLJ-273), kept up to
// date with their publisher while the app is open, by the desktop's rules and
// in its file, `program-sharing.json`.
const FILE = "program-sharing.json";

type Saved = { followed: Record<string, FollowedProgram>; published: Record<string, never> };

function read(): Saved {
  try {
    const saved = JSON.parse(readProfileFile(FILE) ?? "") as Partial<Saved> | null;
    return { ...saved, followed: saved?.followed ?? {}, published: saved?.published ?? {} };
  } catch {
    return { followed: {}, published: {} };
  }
}

const listeners = new Set<() => void>();

// One for each time a profile opens: an update still running when it closed
// never ends, since its worker is gone.
let current: ProgramFollowing | null = null;
let started = false;

function create(): ProgramFollowing {
  return createProgramFollowing({
    applyUpdate,
    store: { read: followedPrograms, write: (followed) => writeProfileFile(FILE, JSON.stringify({ ...read(), followed })) },
    worker: { checkUpdate, followCourse: followDrive, stopSharing: ({ driveKey }) => stopFollowingDrive(driveKey) },
  });
}

export function following(): ProgramFollowing {
  current ??= create();
  return current;
}

export function followedPrograms(): Record<string, FollowedProgram> {
  return read().followed;
}

// Runs `load` when something followed has changed, for a screen showing it.
export function useFollowedChange(load: () => void): void {
  const latest = useRef(load);
  latest.current = load;
  useEffect(() => {
    const listener = () => latest.current();
    listeners.add(listener);
    return () => void listeners.delete(listener);
  }, []);
}

// When a profile opens, with its worker. Once, however often it's called (the
// root layout does again for a link, or when Android makes the screen anew):
// two at a time would update a program in the same folder.
export function startFollowing(): void {
  if (started) return;
  started = true;
  startWorker();
  onDriveChanged(following().onDriveChanged);
  void (async () => {
    finishReplacing();
    await followEarlierImports();
    await following().start();
  })().catch((error) => console.error("[following] starting failed:", error));
}

// Before the profile closes, with its worker.
export function stopFollowing(): void {
  current = null;
  started = false;
}

// Programs imported before the phone followed them: from now on, from where
// their own source.json says they're shared.
async function followEarlierImports(): Promise<void> {
  const known = followedPrograms();
  for (const { kind, name } of (await files.list(root())) ?? []) {
    if (kind !== "directory" || !isValidProgramId(name) || known[name]) continue;
    const source = await readProgramSource(files, root(), name);
    const manifest = await readProgramManifest(files, root(), name).catch(() => null);
    if (source && manifest) following().recordImport({ ...source, programId: name }, channelItemIds(manifest));
  }
}

const root = () => profilePath("programs");
const folder = (name: string) => new Directory(`file://${encodeURI(`${root()}/${name}`)}`);

// The publisher's latest, put together in a folder of its own and checked
// before it takes the old one's place. Reading ignores folders with a dot.
async function applyUpdate(programId: string, driveKey: string): Promise<void> {
  const staging = folder(`.update-${programId}`);
  const retired = folder(`.retired-${programId}`);
  if (staging.exists) staging.delete();
  staging.create({ intermediates: true });
  try {
    await downloadUpdate(driveKey, `${root()}/.update-${programId}`);
    // Checked where it is: its id has to be the folder's it will replace.
    const text = await files.readText(`${root()}/.update-${programId}/program.json`);
    await readProgramManifest({ ...files, readText: async () => text }, root(), programId);
    // Unfollowed, or the profile was closed, meanwhile.
    if (!followedPrograms()[programId]) return;
    if (retired.exists) retired.delete();
    if (folder(programId).exists) folder(programId).moveSync(retired);
    folder(`.update-${programId}`).moveSync(folder(programId));
    if (folder(`.retired-${programId}`).exists) folder(`.retired-${programId}`).delete();
  } finally {
    const left = folder(`.update-${programId}`);
    if (left.exists) left.delete();
  }
  for (const listener of listeners) listener();
}

// The app was closed between the two moves above: the old one goes back.
function finishReplacing(): void {
  for (const programId of Object.keys(followedPrograms())) {
    const retired = folder(`.retired-${programId}`);
    if (!retired.exists) continue;
    if (folder(programId).exists) retired.delete();
    else retired.moveSync(folder(programId));
  }
}
