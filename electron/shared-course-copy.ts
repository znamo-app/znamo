import path from 'node:path'

import { compareCourseVersions, parseCourseVersion } from '@znamo/course/course-versioning'

import { readChangelog } from './course-changes'
import {
  ensureLocalCoursesRoot,
  findMostRecentSnapshot,
  replaceLocalCourseWithVersion,
  resolveOwnCourseRoot,
} from './course-paths'
import { isDraftSameAsVersion } from './course-registry'

// A maintainer's own copy of a course maintained by several people (SLJ-269),
// next to the version that's online.
//
// Version numbers don't tell the two apart: two maintainers can each commit a
// 0.3. Each version's changelog.json does, since it's cumulative (SLJ-27): it
// lists every version it was made from, with the time each was committed. A
// version builds on the one online if it lists it.

// The versions a course went through, newest first (its own is the first).
export type VersionHistory = { cutAt: string; version: string }[]

// - 'latest': the newest version here is the one online, or was made from it.
// - 'older': the one online is newer, and there's nothing here to lose.
// - 'edited': the one online is newer, and this copy has edits or versions
//   that never went online.
export type SharedCopyState = 'edited' | 'latest' | 'older'

const includesVersion = (history: VersionHistory, wanted: VersionHistory[number]) =>
  history.some((entry) => entry.version === wanted.version && entry.cutAt === wanted.cutAt)

// Null for a course that isn't an own one here, or without a version yet.
export async function readSharedCopyState(courseId: string, online: VersionHistory): Promise<SharedCopyState | null> {
  const courseRootPath = await resolveOwnCourseRoot(courseId)
  const newest = courseRootPath ? await findMostRecentSnapshot(path.join(courseRootPath, 'versions')) : null
  if (!courseRootPath || !newest) return null

  const history = await readChangelog(newest.directoryPath)
  if (includesVersion(history, online[0])) return 'latest'

  const wasOnline = history.length > 0 && includesVersion(online, history[0])
  return wasOnline && (await isDraftSameAsVersion(path.join(courseRootPath, 'draft'), newest)) ? 'older' : 'edited'
}

// Whether version `version` of this copy is the one online, or was made from it.
export async function versionBuildsOn(courseId: string, version: string, online: VersionHistory): Promise<boolean> {
  const courseRootPath = await resolveOwnCourseRoot(courseId)
  if (!courseRootPath) return false
  return includesVersion(await readChangelog(path.join(courseRootPath, 'versions', version)), online[0])
}

// This copy becomes the version online, downloaded to `stagingPath`: that
// version, published, and a draft from it. With `keepEdits`, only if there's
// still nothing here to lose, checked in the course's turn so no edit slips
// in between. Versions made here that never went online stay as history,
// except those numbered like the one online or higher: the next version
// counts up from the newest, and has to build on the one online.
// Returns whether it was replaced.
export async function takeSharedVersion(input: {
  courseId: string
  keepEdits: boolean
  online: VersionHistory
  stagingPath: string
}): Promise<boolean> {
  const { courseId, keepEdits, online, stagingPath } = input
  const { version } = online[0]
  const isNotOlder = (other: string) => compareCourseVersions(parseCourseVersion(other), parseCourseVersion(version)) >= 0

  if (!includesVersion(await readChangelog(stagingPath), online[0])) {
    throw new Error("The downloaded course isn't the version expected")
  }
  await ensureLocalCoursesRoot()
  return replaceLocalCourseWithVersion({
    courseId,
    shouldReplace: async () => {
      const state = await readSharedCopyState(courseId, online)
      return keepEdits ? state === 'older' : state === 'older' || state === 'edited'
    },
    stagingPath,
    version,
    versionsToRemove: (versions) => versions.filter(isNotOlder),
  })
}
