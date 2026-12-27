import type { Locale } from "./locale";
import { localizeProgram, type ProgramManifest } from "./program-package";

// What a proposed change of a program maintained by several people does
// (SLJ-268), for the maintainers who approve it. Worked out from the two
// program.json files on the reviewer's own device, never taken from the
// proposer's words.

export type ProgramChange =
  // `title`: the course's, as the program names it.
  | { kind: "course-added" | "course-removed"; title: string }
  // The same course, but students would get it from another code (or it got
  // its first one).
  | { kind: "course-code"; title: string }
  // What the program shows about the course: its titles, publisher, version.
  | { kind: "course-details"; title: string }
  | { kind: "courses-reordered" }
  | { kind: "title"; after: string; before: string; locale: Locale }
  | { kind: "description"; after: string; before: string; locale: Locale }
  | { kind: "languages"; after: Locale[]; before: Locale[] }
  | { kind: "logo" | "banner" | "theme" };

type Course = ProgramManifest["courses"][number];

function courseTitle(course: Course): string {
  const { locales, supportedLocales } = course.snapshot;
  return localizeProgram({ defaultLocale: supportedLocales[0], locales }, supportedLocales[0]).title || course.courseId;
}

const same = (left: unknown, right: unknown) => JSON.stringify(left) === JSON.stringify(right);

// `before`: the program online now; null for the first version its
// maintainers approve together (everything in it is then listed as added).
export function describeProgramChanges(before: ProgramManifest | null, after: ProgramManifest): ProgramChange[] {
  const changes: ProgramChange[] = [];
  const beforeCourses = before?.courses ?? [];

  const locales = [...new Set([...(before?.supportedLocales ?? []), ...after.supportedLocales])];
  for (const field of ["title", "description"] as const) {
    for (const locale of locales) {
      const from = before?.locales[locale]?.[field] ?? "";
      const to = after.locales[locale]?.[field] ?? "";
      if (from !== to) changes.push({ after: to, before: from, kind: field, locale });
    }
  }
  if (before && (!same([...before.supportedLocales].sort(), [...after.supportedLocales].sort()) || before.defaultLocale !== after.defaultLocale)) {
    changes.push({ after: after.supportedLocales, before: before.supportedLocales, kind: "languages" });
  }

  for (const course of after.courses) {
    const old = beforeCourses.find((candidate) => candidate.courseId === course.courseId);
    if (!old) changes.push({ kind: "course-added", title: courseTitle(course) });
    else if (old.code !== course.code) changes.push({ kind: "course-code", title: courseTitle(course) });
    else if (!same(old.snapshot, course.snapshot)) changes.push({ kind: "course-details", title: courseTitle(course) });
  }
  for (const course of beforeCourses) {
    if (!after.courses.some((candidate) => candidate.courseId === course.courseId)) {
      changes.push({ kind: "course-removed", title: courseTitle(course) });
    }
  }
  // Only the courses in both: adding or removing one isn't a new order.
  const orderIn = (courses: Course[], other: Course[]) =>
    courses.map((course) => course.courseId).filter((id) => other.some((course) => course.courseId === id));
  if (!same(orderIn(beforeCourses, after.courses), orderIn(after.courses, beforeCourses))) {
    changes.push({ kind: "courses-reordered" });
  }

  for (const field of ["logo", "banner", "theme"] as const) {
    if (!same(before?.[field] ?? null, after[field])) changes.push({ kind: field });
  }
  return changes;
}
