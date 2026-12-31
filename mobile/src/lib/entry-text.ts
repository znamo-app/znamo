import type { LearnCourseEntry, LearnEntry } from "@znamo/course/learn-list";
import type { TFunction } from "i18next";

// "5 of 12 lessons", "Not started", "Finished".
export function courseStatusText(t: TFunction, { counts, status }: LearnCourseEntry): string {
  if (status === "finished") return t("mobile.learn.finished");
  if (status === "not-started") return t("mobile.learn.notStarted");
  return t(counts.of === "lessons" ? "mobile.learn.lessonsDone" : "mobile.learn.testsDone", { done: counts.done, total: counts.total });
}

// The line under a course or program on Learn: which it is, for a program, and
// how far it is.
export function entryStatusText(t: TFunction, entry: LearnEntry): string {
  if (entry.kind === "course") {
    const status = courseStatusText(t, entry);
    return entry.programTitle === null ? status : `${status} · ${t("mobile.learn.inProgram", { program: entry.programTitle })}`;
  }
  const status = {
    finished: t("mobile.learn.programFinished"),
    "not-started": t("mobile.learn.programNotStarted"),
    started: t("mobile.learn.programCourses", { done: entry.coursesFinished, total: entry.courseTotal }),
  }[entry.status];
  return `${t("mobile.learn.program")} · ${status}`;
}
