import { useQueries } from "@tanstack/react-query";
import { useMemo } from "react";

import { useCourseProgressQuery } from "@/lib/course-progress-queries";
import { useCoursesQuery } from "@/lib/course-queries";
import { programQueryOptions, useProgramsQuery } from "@/lib/program-queries";
import { useShowBundledCourses } from "@/lib/show-bundled-courses-queries";
import { useCourseUpdatesQuery } from "@/lib/sharing-queries";
import { useAppState } from "@/lib/use-app-state";
import type { CourseSummary } from "@znamo/course/course-package";
import { courseToContinue, createLearnList, type LearnCourseEntry, type LearnEntry, type LearnList, type LearnProgramEntry } from "@znamo/course/learn-list";
import { localizeSnapshot, type ProgramManifest, type ProgramSummary } from "@znamo/course/program-package";
import type { CourseUpdateInfo } from "@znamo/course/sharing";

// A course or program on Home, with what its card or row shows beside it.
export type HomeCourse = { course: CourseSummary; entry: LearnCourseEntry; kind: "course"; update?: CourseUpdateInfo };
export type HomeProgram = {
  entry: LearnProgramEntry;
  kind: "program";
  // Its banner and colors, once read.
  manifest?: ProgramManifest;
  program: ProgramSummary;
};
export type HomeItem = HomeCourse | HomeProgram;

export function homeItemPath(item: HomeItem): string {
  return item.kind === "program" ? `/programs/${item.program.id}` : `/courses/${item.course.id}`;
}

// What a student learns from (SLJ-283): courses imported with a code and the
// built-in one (unless it's hidden in Settings), and the programs they follow.
// Your own courses are under My courses. The order, the search and what counts
// as finished are the phone's too: @znamo/course/learn-list.
export function useHomeList() {
  const { locale } = useAppState();
  const { data: courses, isLoading } = useCoursesQuery(locale, { throwOnError: true });
  const { data: programs } = useProgramsQuery(locale);
  const { data: progress } = useCourseProgressQuery();
  // Quiet updates (after "Finish on this version") only show on the course's
  // own page.
  const { data: updates } = useCourseUpdatesQuery();
  const [showBundledCourses] = useShowBundledCourses();

  const followed = useMemo(
    () => (programs ?? []).filter(({ distribution, kind }) => distribution === "imported" && kind === "program"),
    [programs],
  );
  const manifests = useQueries({
    queries: followed.map(({ id }) => programQueryOptions(id)),
    combine: (results) => results.flatMap(({ data }) => data ?? []),
  });

  return useMemo(() => {
    const learning = (courses ?? []).filter(
      ({ distribution, isBuiltIn }) => distribution !== "local" && (showBundledCourses || !isBuiltIn),
    );
    const manifestOf = (programId: string) => manifests.find(({ id }) => id === programId);
    const state = progress ?? { courses: {} };
    const list: LearnList = createLearnList(
      learning.map((course) => ({ ...course, lessonIds: course.stepIds.filter((id) => id.startsWith("lesson-")) })),
      followed.map((program) => ({
        ...program,
        courses:
          manifestOf(program.id)?.courses.map(({ courseId, snapshot }) => ({
            id: courseId,
            ...localizeSnapshot(snapshot, locale),
          })) ?? program.courseIds.map((id) => ({ description: "", id, title: "" })),
      })),
      state,
    );

    const itemOf = (entry: LearnEntry): HomeItem[] => {
      if (entry.kind === "program") {
        const program = followed.find(({ id }) => id === entry.id);
        return program ? [{ entry, kind: "program", manifest: manifestOf(entry.id), program }] : [];
      }
      const course = learning.find(({ id }) => id === entry.id);
      const update = updates?.[entry.id];
      return course ? [{ course, entry, kind: "course", update: update?.visibility === "prominent" ? update : undefined }] : [];
    };

    const next = courseToContinue(list, state);
    const courseItem = (entry: LearnEntry | null | undefined) =>
      entry ? itemOf(entry).find((item): item is HomeCourse => item.kind === "course") : undefined;
    const builtInId = learning.find(({ isBuiltIn }) => isBuiltIn)?.id;

    return {
      builtIn: courseItem(list.courses.find(({ id }) => id === builtInId)),
      // Nothing of their own yet: the built-in course doesn't count, not even
      // when it's finished.
      isNewStudent:
        learning.every(({ isBuiltIn }) => isBuiltIn) && !(programs ?? []).some(({ distribution }) => distribution === "imported"),
      isLoading: isLoading || !programs || !progress,
      list,
      next: courseItem(next),
      // The cards or rows for some of the list's entries.
      toItems: (entries: LearnEntry[]) => entries.flatMap(itemOf),
    };
  }, [courses, followed, isLoading, locale, manifests, programs, progress, showBundledCourses, updates]);
}
