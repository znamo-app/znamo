import { Directory } from "expo-file-system";

import { resolveAssetFilename } from "@znamo/course/course-asset-id";
import { joinPath } from "@znamo/course/course-files";
import type { Locale } from "@znamo/course/locale";
import { localizeProgram, type ProgramCourseSnapshot, type ProgramManifest } from "@znamo/course/program-package";
import { listProgramManifests, programDirectory, readProgramManifest, readProgramPublishers } from "@znamo/course/program-reader";
import type { CoursePublisher } from "@znamo/course/publishers";

import { phoneCourseFiles as files } from "./course-files";
import { hasCourse } from "./courses";
import { profilePath } from "./profile";

// The programs on the phone (SLJ-273): sets of courses to take in order, read
// by the same code as on the desktop. A program only lists its courses; each
// is downloaded by its own code.

export type ProgramSummary = { courseCount: number; hereCount: number; id: string; logoUri: string | null; title: string };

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

const programsRoot = () => profilePath("programs");

function logoUri({ id, logo }: ProgramManifest): string | null {
  const filename = logo === null ? null : resolveAssetFilename(logo);
  return filename === null ? null : `file://${encodeURI(joinPath(programDirectory(programsRoot(), id), "assets", filename))}`;
}

// What the program shows for a course: in the reader's language, else any the
// course has.
function courseText({ locales, supportedLocales }: ProgramCourseSnapshot, language: Locale) {
  return [language, ...supportedLocales].map((locale) => locales[locale]).find((text) => text?.title) ?? { description: "", title: "" };
}

export async function listPrograms(language: Locale): Promise<ProgramSummary[]> {
  const manifests = await listProgramManifests(files, programsRoot());
  return Promise.all(
    manifests
      // Channels (SLJ-31) are stored the same way, but never shown as programs.
      .filter(({ kind }) => kind !== "channel")
      .map(async (manifest) => {
        const here = await Promise.all(manifest.courses.map(({ courseId }) => hasCourse(courseId)));
        return {
          courseCount: here.length,
          hereCount: here.filter(Boolean).length,
          id: manifest.id,
          logoUri: logoUri(manifest),
          title: localizeProgram(manifest, language).title,
        };
      }),
  );
}

// Null when it isn't on this phone (a link to one, say).
export async function readProgram(programId: string, language: Locale): Promise<Program | null> {
  if (!(await hasProgram(programId))) return null;
  const manifest = await readProgramManifest(files, programsRoot(), programId);
  return {
    courses: await Promise.all(
      manifest.courses.map(async ({ code, courseId, snapshot }) => ({
        code,
        ...courseText(snapshot, language),
        here: await hasCourse(courseId),
        id: courseId,
        publisher: snapshot.publisherId === null ? null : { name: snapshot.publisherName ?? null, publisherId: snapshot.publisherId },
      })),
    ),
    ...localizeProgram(manifest, language),
    id: manifest.id,
    logoUri: logoUri(manifest),
    publishers: await readProgramPublishers(files, programsRoot(), programId),
  };
}

export async function hasProgram(programId: string): Promise<boolean> {
  return (await listProgramManifests(files, programsRoot())).some(({ id, kind }) => id === programId && kind !== "channel");
}

// After an import: the worker checks only what decides where a program goes,
// so one that turns out to be damaged is removed again rather than left
// behind, invisible and in the way of a good copy.
export async function checkImportedProgram(programId: string): Promise<void> {
  try {
    await readProgramManifest(files, programsRoot(), programId);
  } catch (error) {
    const folder = new Directory(`file://${encodeURI(programDirectory(programsRoot(), programId))}`);
    if (folder.exists) folder.delete();
    throw error;
  }
}
