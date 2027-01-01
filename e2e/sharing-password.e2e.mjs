// SLJ-55: the publishing identity's password: asked when the profile opens,
// and, if it was skipped, before publishing and before removing something
// published (SLJ-285).

import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { waitFor, waitForText } from './launch.mjs'
import { IDENTITY_PASSWORD, cutAndPublish, finishOnboarding, setUpIdentity, sharingSuite, waitForSharing, writeLesson } from './sharing-suite.mjs'

const { apps, close, launch } = sharingSuite('password', {
  lockedTeacher: 'locked-teacher',
})

const hasCourse = (page, courseId) =>
  page.evaluate((id) => window.courses.list().then((courses) => courses.some((course) => course.id === id)), courseId)

const createDraft = (page, title) =>
  page.evaluate(
    async (title) =>
      (await window.courses.createDraft({ defaultLocale: 'en', locales: { en: { description: '', title } }, supportedLocales: ['en'] })).courseId,
    title,
  )

// "Are you sure", from the ⋯ menu of the teacher's own course or program.
async function openRemoveCourse(page, courseId) {
  await page.evaluate((id) => {
    location.hash = `#/drafts/${id}`
  }, courseId)
  await page.click('[data-testid="course-actions-menu"]')
  await page.getByRole('menuitem', { name: 'Remove course' }).click()
}

async function openRemoveProgram(page, programId) {
  await page.evaluate((id) => {
    location.hash = `#/my-programs/${id}`
  }, programId)
  await page.getByRole('button', { name: 'Program actions' }).click()
  await page.click('[data-testid="remove-program"]')
}

// SLJ-55: the identity's password. After a restart the profile asks for it
// before Home; "Open without publishing" skips it: the courses stay online and
// only publishing waits, asking for the password at the next Publish.
describe("the identity's password", () => {
  let ids
  let code
  let programId

  it('a teacher sets up the identity and publishes', async () => {
    const page = await launch('lockedTeacher')
    await finishOnboarding(page, 'teacher')
    await setUpIdentity(page)
    ids = await page.evaluate(async () => {
      const { courseId } = await window.courses.createDraft({
        defaultLocale: 'en',
        locales: { en: { description: '', title: 'E2E Locked Course' } },
        supportedLocales: ['en'],
      })
      const { sectionId } = await window.courses.createSection({ courseId, title: 'Section' })
      const { lessonId } = await window.courses.createLesson({ courseId, sectionId, title: 'Lesson' })
      return { courseId, lessonId, sectionId }
    })
    await writeLesson(page, ids, 'First version.')
    await cutAndPublish(page, ids.courseId)
    code = (await waitForSharing(page, ids.courseId, (info) => info.status === 'shared')).code

    programId = (await page.evaluate(() => window.programs.create({ locale: 'en', title: 'E2E Locked Program' }))).programId
    await page.evaluate(async ({ courseId, programId }) => {
      const program = await window.programs.get(programId)
      const snapshot = {
        locales: { en: { description: '', title: 'E2E Locked Course' } },
        publisherId: null,
        publisherName: null,
        supportedLocales: ['en'],
        version: null,
      }
      await window.programs.update({ ...program, courses: [{ code: null, courseId, snapshot }] })
      await window.programs.publish(programId)
    }, { courseId: ids.courseId, programId })
  })

  it('the profile asks before Home; without it the course stays online and publishing waits', async () => {
    await close('lockedTeacher')
    const page = await launch('lockedTeacher', { fresh: false })
    await page.locator('[data-testid="publisher-password-gate"]').waitFor()

    await page.getByLabel('Password', { exact: true }).fill('wrong password')
    await page.click('[data-testid="unlock-identity"]')
    await waitForText(page, 'Wrong password. Try again.')
    // The only profile on this computer: open already, online, behind the
    // password step, without tabs over it.
    expect(await page.evaluate(() => window.profiles.getState().then(({ active }) => active !== null))).toBe(true)
    expect(await page.locator('[data-testid="app-tab"]').count()).toBe(0)

    await page.click('[data-testid="open-without-publishing"]')
    await page.locator('[data-testid="app-menu"]').waitFor()
    // Shared again at startup by its code, without the password.
    const shared = await waitForSharing(page, ids.courseId, (info) => info.status === 'shared')
    expect(shared.code).toBe(code)
    // Publishing itself refuses while locked.
    const { version } = await page.evaluate((courseId) => window.courses.cutVersion({ courseId, releaseType: 'minor' }), ids.courseId)
    await expect(
      page.evaluate(({ courseId, version }) => window.courses.publishVersion({ courseId, version }), { courseId: ids.courseId, version }),
    ).rejects.toThrow(/locked/)
  })

  it('locked, what was published stays: Remove asks for the password, and a wrong one or Cancel removes nothing', async () => {
    const page = apps.lockedTeacher.page
    // The main process refuses too, not only the window.
    await expect(page.evaluate((id) => window.courses.remove(id), ids.courseId)).rejects.toThrow(/LOCKED:/)
    await expect(page.evaluate((id) => window.programs.remove(id), programId)).rejects.toThrow(/LOCKED:/)

    const dialog = page.locator('[data-testid="unlock-identity-dialog"]')
    await openRemoveCourse(page, ids.courseId)
    await page.click('[data-testid="confirm-remove-course"]')
    await dialog.getByText("without it the course can't be removed", { exact: false }).waitFor()
    // One dialog at a time.
    await expect.poll(() => page.locator('[role="dialog"]').count()).toBe(1)
    await dialog.getByLabel('Password').fill('wrong password')
    await dialog.locator('[data-testid="unlock-identity"]').click()
    await dialog.getByText('Wrong password.').waitFor({ timeout: 20_000 })
    await dialog.getByRole('button', { name: 'Cancel' }).click()
    await expect.poll(() => page.locator('[role="dialog"]').count()).toBe(0)

    await openRemoveProgram(page, programId)
    await page.click('[data-testid="confirm-remove-program"]')
    await dialog.getByText("without it the program can't be removed", { exact: false }).waitFor()
    await page.keyboard.press('Escape')
    await expect.poll(() => page.locator('[role="dialog"]').count()).toBe(0)

    // Both still here, and the course still online.
    expect(await hasCourse(page, ids.courseId)).toBe(true)
    expect((await page.evaluate((id) => window.programs.get(id), programId)).id).toBe(programId)
    expect((await waitForSharing(page, ids.courseId, (info) => info.status === 'shared')).code).toBe(code)
    expect(await page.evaluate(() => window.sharing.getIdentityStatus())).toMatchObject({ locked: true })
  })

  it("locked, a draft never published and a course from others are removed without the password", async () => {
    const page = apps.lockedTeacher.page
    const draft = await createDraft(page, 'E2E Only A Draft')
    await openRemoveCourse(page, draft)
    await page.click('[data-testid="confirm-remove-course"]')
    await expect.poll(() => hasCourse(page, draft)).toBe(false)
    expect(await page.locator('[data-testid="unlock-identity-dialog"]').count()).toBe(0)

    const program = (await page.evaluate(() => window.programs.create({ locale: 'en', title: 'E2E Draft Program' }))).programId
    await page.evaluate((id) => window.programs.remove(id), program)

    // The built-in course is followed like an imported one: someone else's.
    const builtIn = await page.evaluate(() => window.courses.list().then((courses) => courses.find((course) => course.isBuiltIn)?.id))
    expect(builtIn).toBeTruthy()
    await page.evaluate((id) => window.courses.remove(id), builtIn)
    expect(await hasCourse(page, builtIn)).toBe(false)
  })

  it('Publish asks for the password, then publishes', async () => {
    const page = apps.lockedTeacher.page
    const { publishedVersion: before, versions } = await page.evaluate((id) => window.courses.getVersionHistory(id), ids.courseId)
    const newest = versions[0].version
    expect(before).not.toBe(newest)

    await page.evaluate((id) => {
      location.hash = `#/drafts/${id}`
    }, ids.courseId)
    await page.click('[data-testid="publish-course"]')
    await page.click('[data-testid="confirm-publish"]')
    const dialog = page.locator('[data-testid="unlock-identity-dialog"]')
    await dialog.waitFor()
    expect(await dialog.count()).toBe(1)
    await dialog.getByLabel('Password').fill(IDENTITY_PASSWORD)
    await dialog.locator('[data-testid="unlock-identity"]').click()

    await expect
      .poll(() => page.evaluate((id) => window.courses.getVersionHistory(id), ids.courseId).then((history) => history.publishedVersion))
      .toBe(newest)
    const shared = await waitForSharing(page, ids.courseId, (info) => info.status === 'shared')
    expect(shared.code).toBe(code)
    expect(await page.evaluate(() => window.sharing.getIdentityStatus())).toMatchObject({ locked: false })
  })

  it('unlocked, Remove only asks if you are sure', async () => {
    const page = apps.lockedTeacher.page
    await openRemoveProgram(page, programId)
    await page.click('[data-testid="confirm-remove-program"]')
    await expect.poll(() => page.evaluate(() => window.programs.list('en').then((programs) => programs.map(({ title }) => title)))).not.toContain('E2E Locked Program')
    expect(await page.locator('[data-testid="unlock-identity-dialog"]').count()).toBe(0)
  })

  it('locked again, the right password removes the course', async () => {
    await close('lockedTeacher')
    const page = await launch('lockedTeacher', { fresh: false })
    await page.click('[data-testid="open-without-publishing"]')
    await page.locator('[data-testid="app-menu"]').waitFor()

    await openRemoveCourse(page, ids.courseId)
    await page.click('[data-testid="confirm-remove-course"]')
    const dialog = page.locator('[data-testid="unlock-identity-dialog"]')
    await dialog.getByLabel('Password').fill(IDENTITY_PASSWORD)
    await dialog.locator('[data-testid="unlock-identity"]').click()
    await expect.poll(() => hasCourse(page, ids.courseId), { timeout: 20_000 }).toBe(false)
    await expect.poll(() => page.locator('[role="dialog"]').count()).toBe(0)
  })
})

// SLJ-32 phase 2: a program online. The curator publishes a program (its own
// code); a student imports it with the same Import box as a course, imports
// its courses from its page, and gets the curator's later changes on their
// own, with the added course marked New.
