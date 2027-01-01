import { useTranslation } from "react-i18next";

import type { LearnEntry } from "@znamo/course/learn-list";

// The line under a course or program on Home: which it is, for a program, and
// how far along ("5 of 12 lessons", "Program · not started").
export function useEntryStatus(): (entry: LearnEntry) => string {
  const { t } = useTranslation();

  return (entry) => {
    if (entry.kind === "program") {
      const status = {
        finished: t("home.status.programFinished"),
        "not-started": t("home.status.programNotStarted"),
        started: t("home.status.programCourses", { done: entry.coursesFinished, total: entry.courseTotal }),
      }[entry.status];
      return `${t("programs.program")} · ${status}`;
    }

    const { counts, programTitle } = entry;
    const status = {
      finished: t("home.status.finished"),
      "not-started": t("home.status.notStarted"),
      started: t(counts.of === "lessons" ? "home.status.lessons" : "home.status.tests", { done: counts.done, total: counts.total }),
    }[entry.status];
    return programTitle === null
      ? status
      : `${status} · ${t("home.status.inProgram", { program: programTitle || t("programs.untitled") })}`;
  };
}
