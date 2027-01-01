import { describe, expect, it } from "vitest";

import type { CourseProgressState } from "./course-progress";
import { courseToContinue, createLearnList, type LearnCourse, type LearnProgram, searchLearnList } from "./learn-list";

const course = (id: string, title: string, description = ""): LearnCourse => ({
  description,
  id,
  lessonIds: [`${id}-1`, `${id}-2`],
  stepIds: [`${id}-1`, `${id}-test`, `${id}-2`],
  title,
});
const done = { doneAt: "2026-12-01T10:00:00.000Z" };
const finished = (id: string) => ({ [`${id}-1`]: done, [`${id}-test`]: done, [`${id}-2`]: done });

const courses = [course("a", "Algebra"), course("b", "Biology"), course("c", "Садржај мора", "Плаве рибе"), course("d", "Drawing")];
const programs: LearnProgram[] = [
  { courses: [{ description: "", id: "a", title: "Algebra" }, { description: "", id: "x", title: "Geometry" }], description: "", id: "p", title: "Grade 6" },
];
const progress: CourseProgressState = {
  courses: {
    a: { lastOpenedAt: "2026-12-03", startedAt: "2026-12-01", steps: finished("a") },
    b: { lastOpenedAt: "2026-12-02", startedAt: "2026-12-01", steps: { "b-1": done } },
    d: { lastOpenedAt: "2026-12-04", startedAt: "2026-12-04", steps: finished("d") },
  },
};
const titles = (entries: { title: string }[]) => entries.map(({ title }) => title);

describe("createLearnList", () => {
  it("is one list: what's going on first, finished last, and a program's courses inside it", () => {
    expect(titles(createLearnList(courses, programs, progress).entries)).toEqual(["Grade 6", "Biology", "Садржај мора", "Drawing"]);
  });

  it("puts favorites first", () => {
    const starred = { ...progress, courses: { ...progress.courses, d: { ...progress.courses.d, favorite: true } }, programs: { p: { favorite: true } } };
    expect(titles(createLearnList(courses, programs, starred).entries).slice(0, 2)).toEqual(["Grade 6", "Drawing"]);
  });

  it("says how far each is", () => {
    const { courses: all, programs: sets } = createLearnList(courses, programs, progress);
    expect(all.find(({ id }) => id === "b")).toMatchObject({ counts: { done: 1, of: "lessons", total: 2 }, programTitle: null, status: "started" });
    expect(all.find(({ id }) => id === "a")).toMatchObject({ percent: 100, programTitle: "Grade 6", status: "finished" });
    expect(all.find(({ id }) => id === "c")).toMatchObject({ percent: 0, status: "not-started" });
    expect(sets[0]).toMatchObject({ courseTotal: 2, coursesFinished: 1, percent: 50, status: "started" });
  });

  it("counts tests in a course without lessons", () => {
    const [entry] = createLearnList([{ ...course("t", "Test"), lessonIds: [], stepIds: ["quiz"] }], [], { courses: {} }).courses;
    expect(entry.counts).toEqual({ done: 0, of: "tests", total: 1 });
  });
});

describe("searchLearnList", () => {
  const list = createLearnList(courses, programs, progress);

  it("finds a course inside a program, and a program by a course that isn't here", () => {
    expect(titles(searchLearnList(list, "alg", "all"))).toEqual(["Algebra"]);
    expect(titles(searchLearnList(list, "geom", "all"))).toEqual(["Grade 6"]);
  });

  it("finds words with or without marks, in either script, in descriptions too", () => {
    expect(titles(searchLearnList(list, "sadrzaj", "all"))).toEqual(["Садржај мора"]);
    expect(titles(searchLearnList(list, "Ribe plave", "all"))).toEqual(["Садржај мора"]);
  });

  it("filters", () => {
    expect(titles(searchLearnList(list, "", "courses"))).toEqual(["Biology", "Садржај мора", "Drawing", "Algebra"]);
    expect(titles(searchLearnList(list, "", "programs"))).toEqual(["Grade 6"]);
    expect(searchLearnList(list, "", "favorites")).toEqual([]);
    expect(titles(searchLearnList(list, "", "in-progress"))).toEqual(["Grade 6", "Biology"]);
    expect(titles(searchLearnList(list, "", "finished"))).toEqual(["Drawing", "Algebra"]);
    expect(searchLearnList(list, " ", "all")).toBe(list.entries);
  });
});

describe("courseToContinue", () => {
  it("is the last opened that isn't finished", () => {
    expect(courseToContinue(createLearnList(courses, programs, progress), progress)?.title).toBe("Biology");
  });

  it("is one not started when nothing is in progress, a program's in its own order", () => {
    const own = [course("z", "Zoology"), course("a", "Algebra"), course("e", "Empty")];
    own[2] = { ...own[2], lessonIds: [], stepIds: [] };
    const set: LearnProgram = { courses: [{ description: "", id: "z", title: "Zoology" }, { description: "", id: "a", title: "Algebra" }], description: "", id: "p", title: "A set" };
    const none = { courses: {} };
    expect(courseToContinue(createLearnList(own, [set], none), none)?.title).toBe("Zoology");
    const oneDone = { courses: { z: { steps: finished("z") } } };
    expect(courseToContinue(createLearnList(own, [set], oneDone), oneDone)?.title).toBe("Algebra");
    const allDone = { courses: { a: { steps: finished("a") }, z: { steps: finished("z") } } };
    expect(courseToContinue(createLearnList(own, [set], allDone), allDone)).toBeNull();
  });
});
