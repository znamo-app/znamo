import crypto from "node:crypto";
import fs from "node:fs/promises";

// Replacing a file whole: written under a temporary name next to it, then
// renamed over it, so a reader or a crash never finds half a file. The name is
// unique per write: two writes sharing one would mix their contents.
// `<file>.tmp-…` is what course-changes.ts and the crash recovery in
// course-paths.ts know as a write in progress.
async function replaceFile(targetPath: string, write: (tmpPath: string) => Promise<void>): Promise<void> {
  const tmpPath = `${targetPath}.tmp-${process.pid}-${crypto.randomUUID()}`;

  try {
    await write(tmpPath);
    await fs.rename(tmpPath, targetPath);
  } catch (error) {
    await fs.rm(tmpPath, { force: true }).catch(() => {});
    throw error;
  }
}

export function writeFileAtomic(targetPath: string, contents: string): Promise<void> {
  return replaceFile(targetPath, (tmpPath) => fs.writeFile(tmpPath, contents));
}

export function copyFileAtomic(sourcePath: string, targetPath: string): Promise<void> {
  return replaceFile(targetPath, (tmpPath) => fs.copyFile(sourcePath, tmpPath));
}
