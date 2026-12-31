import { describe, expect, it } from "vitest";

import type { ProgramSummary } from "@znamo/course/program-package";
import { followedChannels } from "@/lib/sidebar-channels";

function program(id: string, overrides: Partial<ProgramSummary> = {}): ProgramSummary {
  return {
    courseCount: 0,
    courseIds: [],
    description: "",
    distribution: "imported",
    id,
    kind: "channel",
    logo: null,
    newCourseCount: 0,
    title: id,
    updatedAt: "2026-12-31T00:00:00.000Z",
    ...overrides,
  };
}

describe("followedChannels", () => {
  it("leaves out programs and your own channel", () => {
    const programs = [program("own", { distribution: "local" }), program("program", { kind: "program" }), program("followed")];
    expect(followedChannels(programs, () => false).map(({ id }) => id)).toEqual(["followed"]);
  });

  it("puts those with something new first, then the starred ones, then keeps the order", () => {
    const programs = [program("a"), program("b"), program("starred"), program("new", { newCourseCount: 2 }), program("c")];
    expect(followedChannels(programs, (id) => id === "starred").map(({ id }) => id)).toEqual(["new", "starred", "a", "b", "c"]);
  });
});
