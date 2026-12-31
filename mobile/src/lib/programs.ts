import { Directory } from "expo-file-system";

import { resolveAssetFilename } from "@znamo/course/course-asset-id";
import { joinPath } from "@znamo/course/course-files";
import type { LearnProgram } from "@znamo/course/learn-list";
import type { Locale } from "@znamo/course/locale";
import { localizeProgram, localizeSnapshot, type ProgramManifest } from "@znamo/course/program-package";
import { listProgramManifests, programDirectory, readProgramManifest, readProgramPublishers } from "@znamo/course/program-reader";
import type { CoursePublisher } from "@znamo/course/publishers";

import { phoneCourseFiles as files } from "./course-files";
import { hasCourse } from "./courses";
import { profilePath } from "./profile";

// The programs on the phone (SLJ-273): sets of courses to take in order, read
// by the same code as on the desktop. A program only lists its courses; each
// is downloaded by its own code.

export type ProgramSummary = LearnProgram & { logoUri: string | null };

export type ProgramCourse = {
  // Null for a course its teacher hasn't published yet.
  code: string | null;
  description: string;
  // On this phone.
  here: boolean;
  id: string;
  publisher: CoursePublisher | null;
  title: string;
};

export type Program = { courses: ProgramCourse[]; description: string; id: string; logoUri: string | null; publishers: CoursePublisher[]; title: string };

export const programsRoot = () => profilePath("programs");

// Its logo's or banner's address, if it has one.
export function programPicture({ id, ...manifest }: ProgramManifest, picture: "banner" | "logo"): string | null {
  const asset = manifest[picture];
  const filename = asset === null ? null : resolveAssetFilename(asset);
  return filename === null ? null : `file://${encodeURI(joinPath(programDirectory(programsRoot(), id), "assets", filename))}`;
}

export async function listPrograms(language: Locale): Promise<ProgramSummary[]> {
  const manifests = await listProgramManifests(files, programsRoot());
  return (
    manifests
      // Channels (SLJ-31) are stored the same way, but never shown as programs.
      .filter(({ kind }) => kind !== "channel")
      .map((manifest) => ({
        courses: manifest.courses.map(({ courseId, snapshot }) => ({ id: courseId, ...localizeSnapshot(snapshot, language) })),
        id: manifest.id,
        logoUri: programPicture(manifest, "logo"),
        ...localizeProgram(manifest, language),
      }))
  );
}

// Programs' own pictures, by their id.
export function logosById(programs: ProgramSummary[]): Record<string, string> {
  return Object.fromEntries(programs.flatMap(({ id, logoUri }) => (logoUri ? [[id, logoUri]] : [])));
}

// Null when it isn't on this phone (a link to one, say).
export async function readProgram(programId: string, language: Locale): Promise<Program | null> {
  if (!(await hasProgram(programId))) return null;
  const manifest = await readProgramManifest(files, programsRoot(), programId);
  return {
    courses: await Promise.all(
      manifest.courses.map(async ({ code, courseId, snapshot }) => ({
        code,
        ...localizeSnapshot(snapshot, language),
        here: await hasCourse(courseId),
        id: courseId,
        publisher: snapshot.publisherId === null ? null : { name: snapshot.publisherName ?? null, publisherId: snapshot.publisherId },
      })),
    ),
    ...localizeProgram(manifest, language),
    id: manifest.id,
    logoUri: programPicture(manifest, "logo"),
    publishers: await readProgramPublishers(files, programsRoot(), programId),
  };
}

export async function hasProgram(programId: string): Promise<boolean> {
  return (await listProgramManifests(files, programsRoot())).some(({ id, kind }) => id === programId && kind !== "channel");
}

// After an import: the worker checks only what decides where a program goes,
// so a program or channel that turns out to be damaged is removed again rather than left
// behind, invisible and in the way of a good copy.
export async function checkImportedProgram(programId: string): Promise<ProgramManifest> {
  try {
    return await readProgramManifest(files, programsRoot(), programId);
  } catch (error) {
    const folder = new Directory(`file://${encodeURI(programDirectory(programsRoot(), programId))}`);
    if (folder.exists) folder.delete();
    throw error;
  }
}
