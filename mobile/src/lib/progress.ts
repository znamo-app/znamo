import type { CourseProgressState } from "@znamo/course/course-progress";
import { createCourseProgress } from "@znamo/course/course-progress-store";

import { readProfileFile, writeProfileFile } from "./profile";

// What the open profile's person has done and starred: `course-progress.json`
// in their folder, the same file and the same rules as on the desktop. Only on
// this device. A screen reads it when it's shown (useOnShow).
const FILE = "course-progress.json";

function read(): CourseProgressState {
  try {
    const saved = JSON.parse(readProfileFile(FILE) ?? "") as Partial<CourseProgressState> | null;
    return { ...saved, courses: saved?.courses ?? {} };
  } catch {
    // None yet, or damaged: progress starts again rather than keeping the app shut.
    return { courses: {} };
  }
}

export const progress = createCourseProgress({
  store: { read, write: (state) => writeProfileFile(FILE, JSON.stringify(state)) },
});
