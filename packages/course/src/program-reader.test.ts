import { describe, expect, it } from "vitest";

import { memoryCourseFiles } from "./course-files";
import type { ProgramManifest } from "./program-package";
import { listProgramManifests, NewerProgramFormatError, readProgramManifest, readProgramPublishers, readProgramSource } from "./program-reader";

const A = "aaaaaaaaaaaaaaaa";
const B = "bbbbbbbbbbbbbbbb";

function program(id: string, extra: Partial<ProgramManifest> = {}): string {
  const manifest: ProgramManifest = {
    banner: null,
    courses: [],
    defaultLocale: "en",
    formatVersion: 1,
    id,
    locales: { en: { description: "", title: `Program ${id}` } },
    logo: null,
    supportedLocales: ["en"],
    theme: null,
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...extra,
  };
  return JSON.stringify(manifest);
}

describe("reading programs", () => {
  it("lists the readable ones, newest change first", async () => {
    const files = memoryCourseFiles({
      "/programs/.import-staging-1/program.json": program(A),
      "/programs/cccccccccccccccc/program.json": "{ not json",
      [`/programs/${A}/program.json`]: program(A),
      [`/programs/${B}/program.json`]: program(B, { updatedAt: "2026-02-01T00:00:00.000Z" }),
    });
    expect((await listProgramManifests(files, "/programs")).map(({ id }) => id)).toEqual([B, A]);
    expect(await listProgramManifests(files, "/nowhere")).toEqual([]);
  });

  it("refuses an id that isn't one, a folder holding another program, and a newer format", async () => {
    const files = memoryCourseFiles({
      [`/programs/${A}/program.json`]: program(B),
      [`/programs/${B}/program.json`]: JSON.stringify({ formatVersion: 2, id: B }),
    });
    await expect(readProgramManifest(files, "/programs", "../../etc")).rejects.toThrow("Invalid program id");
    await expect(readProgramManifest(files, "/programs", A)).rejects.toThrow("damaged");
    await expect(readProgramManifest(files, "/programs", B)).rejects.toThrow(NewerProgramFormatError);
    await expect(readProgramManifest(files, "/programs", "dddddddddddddddd")).rejects.toThrow("isn't here");
  });

  it("says who publishes an imported one, and nobody for the rest", async () => {
    const publisherId = "y".repeat(52);
    const files = memoryCourseFiles({
      [`/programs/${A}/source.json`]: JSON.stringify({ publisher: { id: publisherId, name: "Ana" } }),
      [`/programs/${B}/source.json`]: "{",
    });
    expect(await readProgramPublishers(files, "/programs", A)).toEqual([{ name: "Ana", publisherId }]);
    expect(await readProgramPublishers(files, "/programs", B)).toEqual([]);
  });

  it("says where an imported one is shared from, unless its source.json is damaged", async () => {
    const driveKey = "k".repeat(52);
    const files = memoryCourseFiles({
      [`/programs/${A}/source.json`]: JSON.stringify({ driveKey, publisher: { id: "publisher" } }),
      [`/programs/${B}/source.json`]: JSON.stringify({ driveKey: "not a code" }),
    });
    expect(await readProgramSource(files, "/programs", A)).toEqual({ driveKey, publisherId: "publisher" });
    expect(await readProgramSource(files, "/programs", B)).toBeNull();
    expect(await readProgramSource(files, "/programs", "cccccccccccccccc")).toBeNull();
  });
});
