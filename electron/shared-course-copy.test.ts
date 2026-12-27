import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { readChangelog } from './course-changes'
import {
  createLocalCourseDraft,
  createLocalCourseLesson,
  createLocalCourseSection,
  createRecoveryStagingPath,
  cutLocalCourseVersion,
  ensureLocalCoursesRoot,
  publishLocalCourseVersion,
} from './course-paths'
import { getCourseVersionHistory } from './course-registry'
import { readSharedCopyState, takeSharedVersion, versionBuildsOn, type VersionHistory } from './shared-course-copy'

let userDataDir = ''

vi.mock('electron', () => ({
  app: { getName: () => 'znamo', getPath: () => userDataDir },
  dialog: {},
  shell: {},
}))

process.env.APP_ROOT = process.cwd()

beforeEach(async () => {
  userDataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'znamo-shared-copy-'))
})

afterEach(async () => {
  await fs.rm(userDataDir, { force: true, recursive: true })
})

async function publish(courseId: string) {
  const { version } = await cutLocalCourseVersion({ courseId, releaseType: 'minor' })
  await publishLocalCourseVersion({ courseId, version })
  return version
}

// A section with a lesson: a version takes no empty ones.
async function addSection(courseId: string, title: string) {
  const { sectionId } = await createLocalCourseSection({ courseId, title })
  await createLocalCourseLesson({ courseId, sectionId, title: 'Lesson' })
}

const titles = async (courseRoot: string, folder: string) => {
  const files = (await fs.readdir(path.join(courseRoot, folder), { recursive: true })).filter((file) => path.basename(file) === 'section.json')
  const texts = await Promise.all(files.map((file) => fs.readFile(path.join(courseRoot, folder, file), 'utf8')))
  return texts.map((text) => (JSON.parse(text) as { locales: { en: { title: string } } }).locales.en.title).sort()
}

// A course both maintainers have at 0.1, and then the other maintainer's next
// version, made on "their computer": this one's folder, put aside and back.
async function otherPublishes() {
  const { courseId } = await createLocalCourseDraft({
    defaultLocale: 'en',
    locales: { en: { description: '', title: 'Fractions' } },
    supportedLocales: ['en'],
  })
  await addSection(courseId, 'Shared')
  const base = await publish(courseId)
  const root = path.join(await ensureLocalCoursesRoot(), courseId)
  const aside = path.join(userDataDir, 'aside')
  await fs.cp(root, aside, { recursive: true })

  await addSection(courseId, 'Theirs')
  const version = await publish(courseId)
  const download = path.join(userDataDir, 'download')
  await fs.cp(path.join(root, 'versions', version), download, { recursive: true })
  await fs.writeFile(path.join(download, 'source.json'), '{}')
  await fs.rm(root, { force: true, recursive: true })
  await fs.rename(aside, root)

  const online: VersionHistory = await readChangelog(download)
  const take = async (keepEdits: boolean) => {
    const stagingPath = await createRecoveryStagingPath()
    await fs.cp(download, stagingPath, { recursive: true })
    const taken = await takeSharedVersion({ courseId, keepEdits, online, stagingPath })
    await expect(fs.stat(stagingPath)).rejects.toThrow()
    return taken
  }
  return { base, courseId, online, root, take, version }
}

describe('a maintainer’s own copy and the version online (SLJ-269)', () => {
  it('without edits, takes it: draft, version and release.json, and the next version builds on it', async () => {
    const { base, courseId, online, root, take, version } = await otherPublishes()
    expect(await readSharedCopyState(courseId, online)).toBe('older')
    expect(await versionBuildsOn(courseId, base, online)).toBe(false)

    expect(await take(true)).toBe(true)
    expect(await readSharedCopyState(courseId, online)).toBe('latest')
    expect(await titles(root, 'draft')).toEqual(['Shared', 'Theirs'])
    expect((await fs.readdir(root)).sort()).toEqual(['draft', 'release.json', 'versions'])
    expect(await fs.readdir(path.join(root, 'draft'))).not.toContain('version-meta.json')
    expect(await fs.readdir(path.join(root, 'versions', version))).not.toContain('source.json')
    const history = await getCourseVersionHistory(await ensureLocalCoursesRoot(), courseId)
    expect(history).toMatchObject({ draftMatchesCurrentVersion: true, publishedVersion: version })
    expect(history?.versions.map((entry) => entry.version)).toEqual([version, base])

    const next = await publish(courseId)
    expect(await versionBuildsOn(courseId, next, online)).toBe(true)
    expect(await readSharedCopyState(courseId, online)).toBe('latest')
    expect(await take(false)).toBe(false)
  })

  it('keeps a draft with edits, until told to replace it', async () => {
    const { courseId, online, root, take } = await otherPublishes()
    await addSection(courseId, 'Mine')
    expect(await readSharedCopyState(courseId, online)).toBe('edited')

    expect(await take(true)).toBe(false)
    expect(await titles(root, 'draft')).toEqual(['Mine', 'Shared'])
    expect(await take(false)).toBe(true)
    expect(await titles(root, 'draft')).toEqual(['Shared', 'Theirs'])
  })

  it('tells versions with the same number apart, and replaces the ones made here at or above it', async () => {
    const { base, courseId, online, root, take, version } = await otherPublishes()
    await addSection(courseId, 'Mine')
    expect(await publish(courseId)).toBe(version)
    const { version: higher } = await cutLocalCourseVersion({ courseId, releaseType: 'minor' })
    // The draft equals its newest version, but neither was ever online.
    expect(await readSharedCopyState(courseId, online)).toBe('edited')
    expect(await versionBuildsOn(courseId, version, online)).toBe(false)

    expect(await take(false)).toBe(true)
    expect((await fs.readdir(path.join(root, 'versions'))).sort()).toEqual([base, version].sort())
    expect(await fs.readdir(path.join(root, 'versions'))).not.toContain(higher)
    expect(await titles(root, path.join('versions', version))).toEqual(['Shared', 'Theirs'])
    expect(JSON.parse(await fs.readFile(path.join(root, 'release.json'), 'utf8'))).toMatchObject({
      everPublishedVersions: [base, version],
      publishedVersion: version,
    })
    // The number after it is free again, and that version builds on it.
    const next = await publish(courseId)
    expect(next).toBe(higher)
    expect(await versionBuildsOn(courseId, next, online)).toBe(true)
  })

  it('leaves the copy as it was when the download is not the version expected', async () => {
    const { base, courseId, online, root } = await otherPublishes()
    const stagingPath = await createRecoveryStagingPath()
    await fs.cp(path.join(root, 'versions', base), stagingPath, { recursive: true })
    await expect(takeSharedVersion({ courseId, keepEdits: false, online, stagingPath })).rejects.toThrow(/version expected/)
    expect(await titles(root, 'draft')).toEqual(['Shared'])
    expect(await fs.readdir(path.join(root, 'versions'))).toEqual([base])
  })

  it('has nothing to say about a course without a draft here', async () => {
    const { courseId, online, root } = await otherPublishes()
    await fs.rm(path.join(root, 'draft'), { force: true, recursive: true })
    expect(await readSharedCopyState(courseId, online)).toBeNull()
  })
})
