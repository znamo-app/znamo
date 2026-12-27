import { describe, expect, it } from "vitest";

import { describeProgramChanges } from "./program-changes";
import type { ProgramCourse, ProgramManifest } from "./program-package";

const course = (id: string, change: Partial<ProgramCourse> = {}): ProgramCourse => ({
  code: `code-${id}`,
  courseId: id,
  snapshot: { locales: { en: { description: "", title: `Course ${id}` } }, publisherId: null, supportedLocales: ["en"], version: "1.0" },
  ...change,
});

const program = (change: Partial<ProgramManifest> = {}): ProgramManifest => ({
  banner: null,
  courses: [course("a"), course("b")],
  defaultLocale: "en",
  formatVersion: 1,
  id: "aaaaaaaaaaaaaaaa",
  locales: { en: { description: "", title: "Grade 5" } },
  logo: null,
  supportedLocales: ["en"],
  theme: null,
  updatedAt: "2026-12-26T12:00:00.000Z",
  ...change,
});

describe("describeProgramChanges (SLJ-268)", () => {
  it("says nothing when only the date changed", () => {
    expect(describeProgramChanges(program(), program({ updatedAt: "2026-12-27T12:00:00.000Z" }))).toEqual([]);
  });

  it("names added and removed courses, without calling that a new order", () => {
    expect(describeProgramChanges(program(), program({ courses: [course("c"), course("b")] }))).toEqual([
      { kind: "course-added", title: "Course c" },
      { kind: "course-removed", title: "Course a" },
    ]);
  });

  it("tells a new order", () => {
    expect(describeProgramChanges(program(), program({ courses: [course("b"), course("a")] }))).toEqual([{ kind: "courses-reordered" }]);
  });

  it("points out a course that students would get from another code", () => {
    expect(describeProgramChanges(program(), program({ courses: [course("a", { code: "elsewhere" }), course("b")] }))).toEqual([
      { kind: "course-code", title: "Course a" },
    ]);
  });

  it("shows texts per language, and the languages", () => {
    const after = program({
      locales: { en: { description: "All of it", title: "Grade 5 Math" }, sr: { description: "", title: "Matematika 5" } },
      supportedLocales: ["en", "sr"],
    });
    expect(describeProgramChanges(program(), after)).toEqual([
      { after: "Grade 5 Math", before: "Grade 5", kind: "title", locale: "en" },
      { after: "Matematika 5", before: "", kind: "title", locale: "sr" },
      { after: "All of it", before: "", kind: "description", locale: "en" },
      { after: ["en", "sr"], before: ["en"], kind: "languages" },
    ]);
  });

  it("lists everything for the first version", () => {
    expect(describeProgramChanges(null, program({ logo: "logo.png" })).map((change) => change.kind)).toEqual([
      "title",
      "course-added",
      "course-added",
      "logo",
    ]);
  });
});
