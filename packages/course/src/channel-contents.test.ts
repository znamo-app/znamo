import { describe, expect, it } from "vitest";

import { channelItemIds, channelItems, searchChannelItems } from "./channel-contents";
import { createLearnList } from "./learn-list";
import type { ProgramManifest } from "./program-package";

const code = "a".repeat(52);
const courseEntry = (courseId: string, title: string, own: string | null = code): ProgramManifest["courses"][number] => ({
  code: own,
  courseId,
  snapshot: { locales: { en: { description: "", title } }, publisherId: null, supportedLocales: ["en"], version: null },
});
const manifest: ProgramManifest = {
  banner: null,
  courses: [courseEntry("habits", "Healthy habits"), courseEntry("maths", "Fractions"), courseEntry("draft", "Not yet", null)],
  defaultLocale: "en",
  formatVersion: 1,
  id: "channel",
  kind: "channel",
  locales: { en: { description: "", title: "Hill School" } },
  logo: null,
  programs: [{ code, programId: "grade-6", snapshot: { locales: { en: { description: "Sums", title: "Grade 6" } } } }],
  supportedLocales: ["en"],
  theme: null,
  updatedAt: "2026-12-31",
};
const nothing = createLearnList([], [], { courses: {} });
const withProgram = createLearnList(
  [{ description: "", id: "maths", lessonIds: ["l"], stepIds: ["l"], title: "Fractions, here" }],
  [{ courses: [{ description: "", id: "maths", title: "Fractions" }], description: "", id: "grade-6", title: "Grade 6 maths" }],
  { courses: {} },
);
const titles = (items: { title: string }[]) => items.map(({ title }) => title);

describe("channelItems", () => {
  it("lists programs and courses, without a course that isn't published", () => {
    const items = channelItems(manifest, nothing, [], "sr");
    expect(titles(items)).toEqual(["Grade 6", "Healthy habits", "Fractions"]);
    expect(items.every(({ here }) => here === null)).toBe(true);
    expect(channelItemIds(manifest)).toEqual(["grade-6", "habits", "maths"]);
  });

  it("shows what's on this device as it is here, and a program's course only inside it", () => {
    const items = channelItems(manifest, withProgram, [], "en");
    expect(titles(searchChannelItems(items, "", "all"))).toEqual(["Grade 6 maths", "Healthy habits"]);
    expect(items[0].here).toMatchObject({ kind: "program", status: "not-started" });
  });

  it("marks what's new, unless the student already has it", () => {
    const items = channelItems(manifest, withProgram, ["habits", "maths"], "en");
    expect(titles(items.filter(({ isNew }) => isNew))).toEqual(["Healthy habits"]);
  });
});

describe("searchChannelItems", () => {
  const items = channelItems(manifest, withProgram, [], "en");

  it("finds a course inside a program, by search or filter", () => {
    expect(titles(searchChannelItems(items, "fract", "all"))).toEqual(["Fractions, here"]);
    expect(titles(searchChannelItems(items, "", "courses"))).toEqual(["Healthy habits", "Fractions, here"]);
    expect(titles(searchChannelItems(items, "", "programs"))).toEqual(["Grade 6 maths"]);
  });
});
