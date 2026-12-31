import type { CourseProgressState } from "@znamo/course/course-progress";
import { courseToContinue, createLearnList, type LearnCourseEntry, type LearnList } from "@znamo/course/learn-list";
import type { Locale } from "@znamo/course/locale";

import { coursePath, nextStep, type PathStep } from "./course-path";
import { type FollowedChannel, listChannels } from "./channels";
import { listCourses, readCourse } from "./courses";
import { listPrograms, logosById } from "./programs";
import { progress } from "./progress";

// What the Learn page shows, read from the open profile's folder. The order,
// the search and what counts as finished are @znamo/course's.
export type Learn = {
  // Everything here is finished, so a new code is what comes next.
  allFinished: boolean;
  channels: FollowedChannel[];
  // The course to go on with (or start), at its next lesson or test.
  next: { course: LearnCourseEntry; step: PathStep } | null;
  list: LearnList;
  // Programs' own pictures, by their id.
  logos: Record<string, string>;
};

export async function readLearn(language: Locale): Promise<Learn> {
  const [courses, programs] = await Promise.all([listCourses(language), listPrograms(language)]);
  const state = progress.read();
  const list = createLearnList(courses, programs, state);
  return {
    allFinished: list.entries.length > 0 && list.entries.every(({ status }) => status === "finished"),
    channels: await listChannels(list, language),
    list,
    logos: logosById(programs),
    next: await readNext(list, state, language),
  };
}

async function readNext(list: LearnList, state: CourseProgressState, language: Locale): Promise<Learn["next"]> {
  const entry = courseToContinue(list, state);
  // A course that can't be read shows in the list, and says so when it's opened.
  const course = entry && (await readCourse(entry.id, language).catch(() => null));
  const step = course && nextStep(coursePath(course), state.courses[course.id]);
  return entry && step ? { course: entry, step } : null;
}
