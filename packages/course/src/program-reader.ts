import { type CourseFiles, joinPath } from "./course-files";
import { isNewerProgramFormat, isProgramManifest, isValidProgramId, type ProgramManifest } from "./program-package";
import { type CoursePublisher, publishersFromSource } from "./publishers";

// Reading programs (and channels) from a device's disk, through its
// `CourseFiles` like courses (course-reader.ts): `<programsRoot>/<id>/` holds
// `program.json`, `assets/` and, when imported, `source.json`.

export class NewerProgramFormatError extends Error {
  constructor() {
    super("This program was made with a newer version of Znamo");
  }
}

// The program's folder, for an id from outside (a link, a file, the
// renderer): checked before it becomes a path.
export function programDirectory(programsRoot: string, programId: string): string {
  if (!isValidProgramId(programId)) throw new Error(`Invalid program id "${programId}"`);
  return joinPath(programsRoot, programId);
}

export async function readProgramManifest(files: CourseFiles, programsRoot: string, programId: string): Promise<ProgramManifest> {
  const text = await files.readText(joinPath(programDirectory(programsRoot, programId), "program.json"));
  if (text === null) throw new Error(`Program "${programId}" isn't here`);
  const manifest: unknown = JSON.parse(text);

  if (isNewerProgramFormat(manifest)) throw new NewerProgramFormatError();
  if (!isProgramManifest(manifest) || manifest.id !== programId) throw new Error(`Program "${programId}" is damaged`);
  return manifest;
}

// Every readable program, newest change first. A damaged folder (or one from
// a newer Znamo) is left out rather than failing the whole list.
export async function listProgramManifests(files: CourseFiles, programsRoot: string): Promise<ProgramManifest[]> {
  const entries = (await files.list(programsRoot)) ?? [];
  const manifests = await Promise.all(
    entries
      .filter((entry) => entry.kind === "directory" && isValidProgramId(entry.name))
      .map((entry) => readProgramManifest(files, programsRoot, entry.name).catch(() => null)),
  );
  return manifests
    .filter((manifest): manifest is ProgramManifest => manifest !== null)
    .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
}

// Where an imported program is shared from (its source.json): its code and who
// published it, as it says. Null when it isn't imported.
export async function readProgramSource(files: CourseFiles, programsRoot: string, programId: string): Promise<{ driveKey: string; publisherId: string } | null> {
  try {
    const text = await files.readText(joinPath(programDirectory(programsRoot, programId), "source.json"));
    const source = JSON.parse(text ?? "null") as { driveKey?: unknown; publisher?: { id?: unknown } } | null;
    if (typeof source?.driveKey !== "string" || !/^[a-z0-9]{52,64}$/i.test(source.driveKey)) return null;
    return { driveKey: source.driveKey, publisherId: typeof source.publisher?.id === "string" ? source.publisher.id : "" };
  } catch {
    return null;
  }
}

// Who an imported program says publishes it (its source.json): its publisher,
// then the other maintainers of one maintained together (SLJ-268), each with
// the name they gave. Claims, like a course's. Empty when it isn't imported.
export async function readProgramPublishers(files: CourseFiles, programsRoot: string, programId: string): Promise<CoursePublisher[]> {
  try {
    const text = await files.readText(joinPath(programDirectory(programsRoot, programId), "source.json"));
    return text === null ? [] : publishersFromSource(JSON.parse(text));
  } catch {
    return [];
  }
}
