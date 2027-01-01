// SLJ-283: Home shows everything a student learns from: the course to go on
// with, the channels they follow, and their courses and programs in one list,
// with filters from ten of them; and the field for a first code when there's
// nothing yet.

import fs from 'node:fs'
import path from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { AT, LESSONS, writeFile as write, writeImportedCourse } from './imported-course.mjs'
import { launchApp } from './launch.mjs'
import { recordFailures } from './failures.mjs'

const USER_DATA = '/tmp/znamo-e2e-home'
const PUBLISHER = 'y'.repeat(52)
// Each course's lessons done, and when it was opened last.
const COURSES = [
  ['Chemistry basics', 1, '2026-12-05'],
  ['Healthy habits', 2, '2026-12-03'],
  ['Drawing', 3, '2026-12-04'],
  ['World geography', 0, null],
  ['Maps and compasses', 0, null],
  ['Садржај мора', 0, null],
  ['Reading graphs', 0, null],
  ['Everyday physics with a name that is much too long to fit in two lines of a small card on Home, however wide it is', 0, null],
  ['Fractions', 3, '2026-12-02'],
  ['Shapes', 0, null],
]
const courseId = (index) => `homecourse${'abcdefghijkl'[index]}aaaaa`
let harness

recordFailures(import.meta.filename, () => ({ app: harness }))

// 1x1, blue.
const PICTURE = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64')

function writeProgram(dataDir, { banner = false, courses = [], id, kind, theme = null, title }) {
  const root = path.join(dataDir, 'programs', id)
  if (banner) {
    fs.mkdirSync(path.join(root, 'assets'), { recursive: true })
    fs.writeFileSync(path.join(root, 'assets', 'banner.png'), PICTURE)
  }
  write(path.join(root, 'program.json'), {
    banner: banner ? 'banner.png' : null,
    courses: courses.map((course, index) => ({
      code: 'yna'[index].repeat(52),
      courseId: course.id,
      snapshot: { locales: { en: { description: '', title: course.title } }, publisherId: PUBLISHER, supportedLocales: ['en'], version: '1.0' },
    })),
    defaultLocale: 'en',
    formatVersion: 1,
    id,
    ...(kind ? { kind } : {}),
    locales: { en: { description: '', title } },
    logo: null,
    supportedLocales: ['en'],
    theme,
    updatedAt: AT,
  })
  write(path.join(root, 'source.json'), { publisherId: PUBLISHER, publisherName: title })
}

const go = (hash) =>
  harness.page.evaluate((to) => {
    location.hash = to
  }, hash)
const byId = (id) => harness.page.locator(`[data-testid="${id}"]`)
const titles = async () => (await byId('home-courses').locator('[data-slot="card-link"]').allTextContents()).map((title) => title.slice(0, 24))

beforeAll(async () => {
  harness = await launchApp({ userData: USER_DATA })
  await harness.page.evaluate(() =>
    window.preferences.set({ category: 'other', locale: 'en', nickname: 'E2E', persona: 'course-boy', role: 'student', showBundledCourses: false }),
  )
  await harness.close()
  harness = await launchApp({ fresh: false, userData: USER_DATA })
}, 120_000)

afterAll(async () => {
  await harness?.close()
})

describe('Home', () => {
  it('asks for a code when there are no courses, and finds it without asking again', async () => {
    const { page } = harness
    await byId('home-first-course').waitFor({ timeout: 20_000 })
    await byId('home-first-code').fill('not a code')
    await byId('home-first-find').click()
    await page.getByText("This isn't a Znamo code or link").waitFor()
    await byId('home-first-code').fill(PUBLISHER)
    await byId('home-first-find').click()
    expect(await byId('import-course-code').inputValue()).toBe(PUBLISHER)
    // Not as if it came from a link, which waits for Find.
    expect(await byId('import-from-link').count()).toBe(0)
    expect(await byId('import-find').count()).toBe(0)
    await page.keyboard.press('Escape')
  })

  it('offers the built-in course to who has no code, also once it is started or finished', async () => {
    const { page } = harness
    expect(await byId('home-first-built-in').count()).toBe(0)
    const show = async (showBundledCourses) => {
      await page.evaluate((next) => window.preferences.set({ showBundledCourses: next }), showBundledCourses)
      await page.reload()
      await byId('home-first-code').waitFor({ timeout: 20_000 })
    }
    await show(true)
    const builtIn = byId('home-first-built-in')
    await builtIn.getByText('Not started').waitFor()
    expect(await byId('home-courses').count()).toBe(0)
    await byId('home-continue-button').getByText('Start', { exact: true }).click()
    await expect.poll(() => page.url()).toContain('/lessons/')

    const course = await page.evaluate(async () => (await window.courses.list('en')).find(({ isBuiltIn }) => isBuiltIn))
    const progressFile = path.join(harness.dataDir, 'course-progress.json')
    const finish = async (stepIds) => {
      await harness.close()
      const steps = Object.fromEntries(stepIds.map((id) => [id, { doneAt: AT }]))
      write(progressFile, { courses: { [course.id]: { favorite: false, lastOpenedAt: AT, startedAt: AT, steps } } })
      harness = await launchApp({ fresh: false, userData: USER_DATA })
      await byId('home-first-built-in').waitFor({ timeout: 20_000 })
    }
    await finish(course.stepIds.slice(0, 1))
    await byId('home-continue-button').getByText('Continue', { exact: true }).waitFor()
    expect(await byId('home-first-built-in').innerText()).toMatch(/Next: .+\n1 of \d+ lessons/)
    await finish(course.stepIds)
    await byId('home-first-built-in').getByText('Finished').waitFor()
    expect(await byId('home-continue-button').count()).toBe(0)
    await harness.page.evaluate(() => window.preferences.set({ showBundledCourses: false }))
  })

  it('lists courses and programs together, and goes on with the last one opened', async () => {
    const { dataDir } = harness
    await harness.close()
    COURSES.forEach(([title], index) => writeImportedCourse(dataDir, { id: courseId(index), title }))
    const inSet = [7, 8].map((index) => ({ id: courseId(index), title: COURSES[index][0] }))
    writeProgram(dataDir, { banner: true, courses: [...inSet, { id: 'notonthisdevicea', title: 'Geometry' }], id: 'homeprogramaaaaa', title: 'Grade 6 maths' })
    writeProgram(dataDir, { courses: [], id: 'homeprogrambbbbb', theme: { background: '#ffffff', foreground: '#111111', primary: '#3b5998' }, title: 'Our town' })
    const channels = [
      { id: 'homechannelaaaaa', title: 'Ana' },
      { courses: [{ id: 'newcourseaaaaaaa', title: 'New' }], id: 'homechannelbbbbb', title: 'A school whose name is far too long for two short lines' },
    ]
    for (const channel of channels) writeProgram(dataDir, { ...channel, kind: 'channel' })
    const followed = Object.fromEntries(
      ['homeprogramaaaaa', 'homeprogrambbbbb', ...channels.map(({ id }) => id)].map((id, index) => [
        id,
        { driveKey: String(index).repeat(64), followedSince: AT, publisherId: PUBLISHER, seenCourseIds: id === 'homeprogramaaaaa' ? [...inSet.map((course) => course.id), 'notonthisdevicea'] : [] },
      ]),
    )
    write(path.join(dataDir, 'program-sharing.json'), { followed, published: {} })
    write(path.join(dataDir, 'course-progress.json'), {
      courses: Object.fromEntries(
        COURSES.flatMap(([, done, openedAt], index) =>
          openedAt
            ? [[courseId(index), { favorite: index === 3, lastOpenedAt: openedAt, startedAt: openedAt, steps: Object.fromEntries(LESSONS.slice(0, done).map((_, at) => [`lesson-0${at + 1}-a`, { doneAt: openedAt }])) }]]
            : [],
        ),
      ),
      programs: { homeprogrambbbbb: { favorite: true, favoritedAt: AT } },
    })
    harness = await launchApp({ fresh: false, userData: USER_DATA })
    await byId('home-courses').waitFor({ timeout: 20_000 })

    // The favorite, then in progress (opened last first), not started, finished.
    await expect.poll(titles).toEqual([
      'Our town',
      'Chemistry basics',
      'Healthy habits',
      'Grade 6 maths',
      'Maps and compasses',
      'Reading graphs',
      'Shapes',
      'World geography',
      'Садржај мора',
      'Drawing',
    ])
    expect(await byId('home-status').first().innerText()).toBe('Program · not started')
    expect(await byId('home-program').nth(1).locator('[data-testid="home-status"]').innerText()).toBe('Program · 1 of 3 finished')
    expect(await byId('home-course').first().locator('[data-testid="home-status"]').innerText()).toBe('1 of 3 lessons')
    // Its small picture: the middle of its banner.
    expect(await byId('home-program').nth(1).locator('[data-slot="cover-thumbnail"] img').getAttribute('src')).toContain('banner.png')

    expect(await byId('home-continue').innerText()).toContain('Chemistry basics')
    expect(await byId('home-continue-button').innerText()).toBe('Continue')
    expect(await byId('home-continue').innerText()).toContain('Next: Second')
    expect(await byId('home-continue').innerText()).toContain('1 of 3 lessons')
    // The progress, from the top of its letters to the bottom of its bar, is
    // in line with the button.
    const middle = async (locator) => {
      const { height, y } = await locator.boundingBox()
      return y + height / 2
    }
    const progress = byId('home-continue').locator('[data-slot="labeled-progress"]')
    expect(Math.abs((await middle(progress)) - (await middle(byId('home-continue-button'))))).toBeLessThan(1)
  })

  it('shows the followed channels, those with something new first', async () => {
    const channels = byId('home-channel')
    expect(await channels.count()).toBe(2)
    expect(await channels.first().getAttribute('aria-label')).toBe('A school whose name is far too long for two short lines, something new')
    await channels.first().focus()
    await harness.page.keyboard.press('Tab')
    await harness.page.keyboard.press('Shift+Tab')
    await expect.poll(() => harness.page.locator('[data-slot="tooltip-content"]').allTextContents()).toEqual(['A school whose name is far too long for two short lines'])
  })

  it('filters, and searches with ⌘K, also inside programs', async () => {
    const { page } = harness
    await byId('home-filter-finished').click()
    await expect.poll(titles).toEqual(['Drawing', 'Fractions'])
    expect(await byId('home-courses').innerText()).toContain('In Grade 6 maths')
    await byId('home-filter-programs').click()
    await expect.poll(titles).toEqual(['Our town', 'Grade 6 maths'])
    await byId('home-filter-in-progress').click()
    await expect.poll(titles).toEqual(['Chemistry basics', 'Healthy habits', 'Grade 6 maths'])
    await byId('home-filter-all').click()

    await page.keyboard.press(process.platform === 'darwin' ? 'Meta+k' : 'Control+k')
    await page.keyboard.type('sadrzaj')
    await expect.poll(titles).toEqual(['Садржај мора'])
    expect(await byId('home-continue').count()).toBe(0)
    // A program by a course in it that isn't on this device.
    await byId('course-search').fill('geometry')
    await expect.poll(titles).toEqual(['Grade 6 maths'])
    await byId('course-search').fill('nothing like this')
    await byId('home-nothing-found').waitFor()
    await page.keyboard.press('Escape')
    await expect.poll(async () => (await titles()).length).toBe(10)
  })

  it('has table and list views, and goes straight to the next lesson', async () => {
    const { page } = harness
    await byId('view-options').click()
    await byId('view-option-table').click()
    await expect.poll(() => byId('home-courses').locator('[data-slot="list-row"]').count()).toBe(10)
    await page.keyboard.press('Escape')
    await byId('view-options').click()
    await byId('view-option-list').click()
    await expect.poll(async () => (await titles()).length).toBe(10)
    await page.keyboard.press('Escape')
    await byId('view-options').click()
    await byId('view-option-cards').click()
    await page.keyboard.press('Escape')

    await byId('home-continue-button').click()
    await expect.poll(() => page.url()).toContain(`#/courses/${courseId(0)}/lessons/lesson-02-a`)
    await go('#/')
    await byId('home-continue').waitFor()
  })
})
