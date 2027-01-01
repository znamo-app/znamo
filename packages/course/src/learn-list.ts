import { type CourseProgress, type CourseProgressState, summarizeCourseProgress, summarizeProgramProgress } from "./course-progress";

// The phone's Learn page (SLJ-279) and the desktop's Home (SLJ-283): one list
// of a student's courses and programs, favorites first, with a course that's in a program shown only
// inside it, until it's searched for; and the course to continue.

export type LearnCourse = {
  description: string;
  id: string;
  lessonIds: string[];
  // Its lessons and tests in order: what its progress counts.
  stepIds: string[];
  title: string;
};

export type LearnProgram = {
  // In order, also those not on this device.
  courses: { description: string; id: string; title: string }[];
  description: string;
  id: string;
  title: string;
};

export type LearnStatus = "finished" | "not-started" | "started";

type EntryBase = {
  description: string;
  favorite: boolean;
  id: string;
  // How far it is, 0 to 100.
  percent: number;
  status: LearnStatus;
  title: string;
};

export type LearnCourseEntry = EntryBase & {
  // Its lessons, or its tests if it has no lessons.
  counts: { done: number; of: "lessons" | "tests"; total: number };
  kind: "course";
  // The program it's in, if any.
  programTitle: string | null;
};

export type LearnProgramEntry = EntryBase & {
  courseIds: string[];
  courseTotal: number;
  coursesFinished: number;
  kind: "program";
  // Titles and descriptions of its courses that aren't on this device.
  missingCourseTexts: string[];
};

export type LearnEntry = LearnCourseEntry | LearnProgramEntry;

// Each app shows the ones it has room for.
export type LearnFilter = "all" | "courses" | "favorites" | "finished" | "in-progress" | "programs";

export type LearnList = {
  // Every course on the device, also those inside programs.
  courses: LearnCourseEntry[];
  // The list as it's first shown.
  entries: LearnEntry[];
  programs: LearnProgramEntry[];
};

function courseEntry(course: LearnCourse, progress: CourseProgress | undefined, programTitle: string | null): LearnCourseEntry {
  const { completedAt, done, total } = summarizeCourseProgress(course.stepIds, progress);
  const counted = course.lessonIds.length > 0 ? course.lessonIds : course.stepIds;
  return {
    counts: {
      done: counted.filter((id) => progress?.steps[id]?.doneAt).length,
      of: course.lessonIds.length > 0 ? "lessons" : "tests",
      total: counted.length,
    },
    description: course.description,
    favorite: progress?.favorite === true,
    id: course.id,
    kind: "course",
    percent: total === 0 ? 0 : (done / total) * 100,
    programTitle,
    status: completedAt ? "finished" : done > 0 || progress?.startedAt ? "started" : "not-started",
    title: course.title,
  };
}

const STATUS_ORDER: Record<LearnStatus, number> = { started: 0, "not-started": 1, finished: 2 };

export function createLearnList(courses: LearnCourse[], programs: LearnProgram[], progress: CourseProgressState): LearnList {
  const programOf = new Map<string, string>();
  for (const program of programs) {
    for (const { id } of program.courses) if (!programOf.has(id)) programOf.set(id, program.title);
  }

  const courseEntries = courses.map((course) => courseEntry(course, progress.courses[course.id], programOf.get(course.id) ?? null));
  const here = new Set(courses.map(({ id }) => id));
  const programEntries = programs.map((program): LearnProgramEntry => {
    const ids = program.courses.map(({ id }) => id);
    const coursesFinished = courseEntries.filter(({ id, status }) => status === "finished" && ids.includes(id)).length;
    return {
      courseIds: ids,
      courseTotal: ids.length,
      coursesFinished,
      description: program.description,
      favorite: progress.programs?.[program.id]?.favorite === true,
      id: program.id,
      kind: "program",
      missingCourseTexts: program.courses.filter(({ id }) => !here.has(id)).flatMap(({ description, title }) => [title, description]),
      percent: ids.length === 0 ? 0 : (coursesFinished / ids.length) * 100,
      status: summarizeProgramProgress(ids, courses, progress.courses),
      title: program.title,
    };
  });

  // Favorites, then what was opened last, then what isn't started, and what's
  // finished at the end.
  const openedAt = (entry: LearnEntry): string => {
    if (entry.kind === "course") return progress.courses[entry.id]?.lastOpenedAt ?? "";
    const own = programs.find(({ id }) => id === entry.id)?.courses ?? [];
    return own.reduce((latest, { id }) => {
      const at = progress.courses[id]?.lastOpenedAt ?? "";
      return at > latest ? at : latest;
    }, "");
  };
  const inOrder = <Entry extends LearnEntry>(entries: Entry[]): Entry[] =>
    [...entries].sort(
      (left, right) =>
        Number(right.favorite) - Number(left.favorite) ||
        STATUS_ORDER[left.status] - STATUS_ORDER[right.status] ||
        openedAt(right).localeCompare(openedAt(left)) ||
        left.title.localeCompare(right.title),
    );

  return {
    courses: inOrder(courseEntries),
    entries: inOrder([...courseEntries.filter(({ programTitle }) => programTitle === null), ...programEntries]),
    programs: inOrder(programEntries),
  };
}

// Serbian Cyrillic as plain letters.
const CYRILLIC: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", ђ: "dj", е: "e", ж: "z", з: "z", и: "i", ј: "j", к: "k", л: "l", љ: "lj", м: "m",
  н: "n", њ: "nj", о: "o", п: "p", р: "r", с: "s", т: "t", ћ: "c", у: "u", ф: "f", х: "h", ц: "c", ч: "c", џ: "dz", ш: "s",
};

// Whether every word of `query` is in `texts`. An empty one matches all.
export function matchesSearch(query: string, texts: string[]): boolean {
  const text = searchable(texts.join(" "));
  return searchable(query)
    .split(/\s+/)
    .every((word) => text.includes(word));
}

// So "sadrzaj" finds "Sadržaj" and "Садржај".
function searchable(text: string): string {
  return text
    .toLowerCase()
    .replace(/[а-џ]/g, (letter) => CYRILLIC[letter] ?? letter)
    .replace(/đ/g, "dj")
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

// What a search and a filter leave. Unless it's all of them, courses inside
// programs come up too, by themselves. A program is also found by its courses
// that aren't on this device.
export function searchLearnList({ courses, entries, programs }: LearnList, query: string, filter: LearnFilter): LearnEntry[] {
  if (query.trim() === "" && filter === "all") return entries;

  const everything: LearnEntry[] = [...entries, ...courses.filter(({ programTitle }) => programTitle !== null)];
  const kept = {
    all: everything,
    courses,
    favorites: everything.filter(({ favorite }) => favorite),
    finished: everything.filter(({ status }) => status === "finished"),
    "in-progress": everything.filter(({ status }) => status === "started"),
    programs,
  }[filter];
  return kept.filter((entry) =>
    matchesSearch(query, [entry.title, entry.description, ...(entry.kind === "program" ? entry.missingCourseTexts : [])]),
  );
}

// The course opened last, of those started and not finished. With none in
// progress, the list's first course that isn't started: in a program, the
// first of its courses on this device that isn't finished. Null when there's
// nothing left to do here.
export function courseToContinue({ courses, entries }: LearnList, progress: CourseProgressState): LearnCourseEntry | null {
  const openedAt = ({ id }: LearnCourseEntry) => progress.courses[id]?.lastOpenedAt ?? "";
  // One without lessons or tests can't be continued, or finished.
  const unfinished = courses.filter(({ counts, status }) => status !== "finished" && counts.total > 0);
  const started = unfinished.filter(({ status }) => status === "started");
  if (started.length > 0) return started.reduce((latest, course) => (openedAt(course) > openedAt(latest) ? course : latest));

  const inListOrder = entries.flatMap((entry) => (entry.kind === "program" ? entry.courseIds : [entry.id]));
  return inListOrder.flatMap((id) => unfinished.find((course) => course.id === id) ?? [])[0] ?? null;
}
