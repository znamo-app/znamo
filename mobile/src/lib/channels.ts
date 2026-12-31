import { channelItemIds, channelItems, type ChannelItem } from "@znamo/course/channel-contents";
import { createLearnList, type LearnList } from "@znamo/course/learn-list";
import type { Locale } from "@znamo/course/locale";
import { localizeProgram, type ProgramManifest } from "@znamo/course/program-package";
import { listProgramManifests, programDirectory, readProgramManifest, readProgramPublishers } from "@znamo/course/program-reader";
import type { CoursePublisher } from "@znamo/course/publishers";
import { Directory } from "expo-file-system";

import { phoneCourseFiles as files } from "./course-files";
import { listCourses, readCourseChannelCode } from "./courses";
import { followedPrograms, following } from "./following";
import { listPrograms, logosById, programPicture, programsRoot } from "./programs";
import { progress } from "./progress";

// The channels this person follows (SLJ-279). A channel is stored like a
// program, marked `kind: "channel"` (SLJ-31), and having it here is following
// it. Courses and programs got from it stay when it's unfollowed.

export type FollowedChannel = { hasNew: boolean; id: string; imageUri: string | null; title: string };

export type Channel = {
  bannerUri: string | null;
  code: string;
  description: string;
  // False once it's unfollowed, on its page that's still open.
  followed: boolean;
  id: string;
  imageUri: string | null;
  items: ChannelItem[];
  // Its programs' own pictures, by their id.
  logos: Record<string, string>;
  manifest: ProgramManifest;
  publishers: CoursePublisher[];
  title: string;
};

const channelManifests = async (): Promise<ProgramManifest[]> =>
  (await listProgramManifests(files, programsRoot())).filter(({ id, kind }) => kind === "channel" && followedPrograms()[id]);

const newIds = (manifest: ProgramManifest) => following().newCourseIds(manifest.id, channelItemIds(manifest));

// By name, so each keeps its place. `learn`: what's here already, which is
// nothing new.
export async function listChannels(learn: LearnList, language: Locale): Promise<FollowedChannel[]> {
  return (await channelManifests())
    .map((manifest) => ({
      hasNew: channelItems(manifest, learn, newIds(manifest), language).some(({ isNew }) => isNew),
      id: manifest.id,
      imageUri: programPicture(manifest, "logo"),
      title: localizeProgram(manifest, language).title,
    }))
    .sort((left, right) => left.title.localeCompare(right.title));
}

// Null when it isn't followed here, unless `shown`: the page it was unfollowed
// on goes on showing it, with what's here now.
export async function readChannel(channelId: string, language: Locale, shown?: Channel | null): Promise<Channel | null> {
  const followed = followedPrograms()[channelId];
  const stored = followed && (await readProgramManifest(files, programsRoot(), channelId).catch(() => null));
  const manifest = stored ?? shown?.manifest;
  if (manifest?.kind !== "channel") return null;
  const [courses, programs] = await Promise.all([listCourses(language), listPrograms(language)]);
  const items = channelItems(manifest, createLearnList(courses, programs, progress.read()), stored ? newIds(manifest) : [], language);
  if (!stored) return shown ? { ...shown, followed: false, items } : null;
  return {
    ...localizeProgram(manifest, language),
    bannerUri: programPicture(manifest, "banner"),
    code: followed.driveKey,
    followed: true,
    id: channelId,
    imageUri: programPicture(manifest, "logo"),
    items,
    logos: logosById(programs),
    manifest,
    publishers: await readProgramPublishers(files, programsRoot(), channelId),
  };
}

export async function hasChannel(channelId: string): Promise<boolean> {
  return (await channelManifests()).some(({ id }) => id === channelId);
}

// Its page was opened: what's on it now isn't new any more.
export async function markChannelSeen(channelId: string): Promise<void> {
  const manifest = await readProgramManifest(files, programsRoot(), channelId);
  following().markSeen(channelId, channelItemIds(manifest));
}

export async function unfollowChannel(channelId: string): Promise<void> {
  await following().forget(channelId);
  const folder = new Directory(`file://${encodeURI(programDirectory(programsRoot(), channelId))}`);
  if (folder.exists) folder.delete();
}

// The channel a course names. `id` once it's followed here, with whether it
// lists the course: only then is it true that the course is theirs.
export type CourseChannel = { code: string; id: null } | { code: string; id: string; imageUri: string | null; listsIt: boolean; title: string };

export async function readCourseChannel(courseId: string, language: Locale): Promise<CourseChannel | null> {
  const code = await readCourseChannelCode(courseId);
  if (!code) return null;
  const manifest = (await channelManifests()).find(({ id }) => {
    const { driveKey, previousDriveKeys = [] } = followedPrograms()[id];
    return [driveKey, ...previousDriveKeys].includes(code);
  });
  if (!manifest) return { code, id: null };
  return {
    code,
    id: manifest.id,
    imageUri: programPicture(manifest, "logo"),
    listsIt: channelItemIds(manifest).includes(courseId),
    title: localizeProgram(manifest, language).title,
  };
}
