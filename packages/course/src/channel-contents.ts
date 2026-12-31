import { type LearnCourseEntry, type LearnEntry, type LearnList, type LearnProgramEntry, matchesSearch } from "./learn-list";
import type { Locale } from "./locale";
import { localizeSnapshot, type ProgramManifest } from "./program-package";

// What a followed channel shows a student (SLJ-279): its programs and courses
// in one list, each with how far they are when it's on this device, else as
// the channel describes it, to get by its code.

export type ChannelItem = {
  code: string;
  description: string;
  // Set once it's on this device.
  here: LearnCourseEntry | LearnProgramEntry | null;
  id: string;
  // In one of the channel's programs that's on this device, so listed only
  // when it's searched for.
  inProgram: boolean;
  isNew: boolean;
  kind: "course" | "program";
  title: string;
};

export type ChannelFilter = "all" | "courses" | "programs";

// Everything on the channel by id, as the student has seen it or not.
export function channelItemIds({ courses, programs = [] }: ProgramManifest): string[] {
  return [...programs.map(({ programId }) => programId), ...courses.filter(({ code }) => code !== null).map(({ courseId }) => courseId)];
}

// The programs, then the courses newest first, as the channel keeps them
// (it doesn't say when a program was added).
export function channelItems(manifest: ProgramManifest, learn: LearnList, newIds: string[], locale: Locale): ChannelItem[] {
  const item = (kind: ChannelItem["kind"], id: string, code: string, snapshot: Parameters<typeof localizeSnapshot>[0]): ChannelItem => {
    const entries: LearnEntry[] = kind === "program" ? learn.programs : learn.courses;
    const here = entries.find((entry) => entry.id === id) ?? null;
    const { description, title } = here ?? localizeSnapshot(snapshot, locale);
    return { code, description, here, id, inProgram: false, isNew: newIds.includes(id) && !here, kind, title };
  };
  const programs = (manifest.programs ?? []).map(({ code, programId, snapshot }) => item("program", programId, code, snapshot));
  const inPrograms = new Set(programs.flatMap(({ here }) => (here?.kind === "program" ? here.courseIds : [])));
  const courses = manifest.courses.flatMap(({ code, courseId, snapshot }) =>
    code === null ? [] : [{ ...item("course", courseId, code, snapshot), inProgram: inPrograms.has(courseId) }],
  );
  return [...programs, ...courses];
}

export function searchChannelItems(items: ChannelItem[], query: string, filter: ChannelFilter): ChannelItem[] {
  if (query.trim() === "" && filter === "all") return items.filter(({ inProgram }) => !inProgram);
  return items.filter(
    (item) =>
      (filter === "all" || filter === (item.kind === "program" ? "programs" : "courses")) &&
      matchesSearch(query, [item.title, item.description, ...(item.here?.kind === "program" ? item.here.missingCourseTexts : [])]),
  );
}

// What a student can find new in something they follow: a program's courses,
// or all that's on a channel.
export function followedItemIds(manifest: ProgramManifest): string[] {
  return manifest.kind === "channel" ? channelItemIds(manifest) : manifest.courses.map(({ courseId }) => courseId);
}
