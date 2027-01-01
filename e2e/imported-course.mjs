// An imported course written to disk as the app keeps it, for tests that need
// one without a network: Home shows its list from the first course that isn't
// the built-in one.

import fs from 'node:fs'
import path from 'node:path'

export const AT = '2026-12-01T10:00:00.000Z'
export const LESSONS = ['First', 'Second', 'Third']

export function writeFile(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, typeof value === 'string' ? value : JSON.stringify(value))
}

// `id` is 16 characters of a-z and 2-7. Its lessons are `lesson-01-a` and on.
export function writeImportedCourse(dataDir, { id, title }) {
  const root = path.join(dataDir, 'courses', id)
  const locales = (text) => ({ en: { description: '', title: text } })
  writeFile(path.join(root, 'course.json'), {
    builtin: false,
    courseSchemaVersion: '1',
    createdAt: AT,
    defaultLocale: 'en',
    entrySectionId: 'section-01-a',
    id,
    locales: locales(title),
    minAppVersion: '0.1',
    slug: id,
    status: 'published',
    supportedLocales: ['en'],
    updatedAt: AT,
    version: '1.0',
  })
  writeFile(path.join(root, 'section-01-a', 'section.json'), { id: 'section-01-a', locales: locales('Section'), slug: 'a' })
  LESSONS.forEach((lesson, at) => {
    const lessonId = `lesson-0${at + 1}-a`
    writeFile(path.join(root, 'section-01-a', `${lessonId}.json`), { id: lessonId, locales: locales(lesson), slug: lessonId })
    writeFile(path.join(root, 'section-01-a', 'locales', 'en', `${lessonId}.md`), `# ${lesson}`)
  })
}
