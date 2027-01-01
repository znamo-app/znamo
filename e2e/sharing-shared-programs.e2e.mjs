// SLJ-268: a program maintained by two teachers. Ana invites Marko; each
// change waits for the other's approval, then reaches the student on its own,
// who follows the program to its shared code.

import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { bodyText, waitFor, waitForText } from './launch.mjs'
import { finishOnboarding, IDENTITY_PASSWORD, importCourse, setUpIdentity, sharingSuite } from './sharing-suite.mjs'

const { ROOT, apps, close, data, identityFilePath, launch } = sharingSuite('shared-programs', {
  maintainer: 'maintainer',
  owner: 'owner',
  ownerNew: 'owner-new',
  student: 'student',
})

const poll = (read, timeout = 90_000) => expect.poll(read, { interval: 500, timeout })
const go = (page, hash) => page.evaluate((hash) => (location.hash = hash), hash)

describe('a program maintained by two teachers', () => {
  let programId
  let oldCode
  let sharedKey

  const titleOn = (page) =>
    page.evaluate((id) => window.programs.get(id).then((program) => program.locales.en.title, () => null), programId)
  const codeOn = (page) => page.evaluate((id) => window.programs.getSharing(id).then((info) => info.code, () => null), programId)
  const infoOn = (page) => page.evaluate((programId) => window.maintainers.get({ programId }), programId)
  const waitingFor = (page) =>
    page.evaluate(() => window.maintainers.listApprovals().then(({ items }) => items.find((item) => item.group === 'waiting-for-you') ?? null))

  async function openEditor(page) {
    await go(page, `#/my-programs/${programId}`)
    await page.locator('[data-testid="program-editor"]').waitFor()
  }

  // Types a new title in the editor and presses Publish (saves first).
  async function publishTitle(page, title) {
    await openEditor(page)
    await page.fill('[data-testid="program-title-en"]', title)
    await page.click('[data-testid="program-publish"]')
  }

  // Opens what waits for this teacher in Approvals, and approves it.
  async function approveInApp(page, check = async () => {}) {
    await poll(() => waitingFor(page)).not.toBeNull()
    const { hash, publicId } = await waitingFor(page)
    await go(page, `#/approvals/${publicId}/${hash}`)
    await page.locator('[data-testid="program-changes"]').waitFor({ timeout: 60_000 })
    await check(page)
    await page.click('[data-testid="approve-version"]')
    await waitFor(page, () => location.hash === '#/approvals', { timeout: 60_000 })
  }

  it('Ana publishes a program, a student imports it, and Marko joins with her invite', async () => {
    const ana = await launch('owner')
    await finishOnboarding(ana, 'teacher')
    await setUpIdentity(ana)
    await ana.evaluate(() => window.preferences.set({ publisherName: 'Ana E2E' }))
    fs.copyFileSync(identityFilePath('owner'), path.join(ROOT, 'owner.znamo-identity'))
    programId = (await ana.evaluate(() => window.programs.create({ locale: 'en', title: 'Grade 5' }))).programId
    oldCode = (await ana.evaluate((id) => window.programs.publish(id), programId)).code

    const student = await launch('student')
    await finishOnboarding(student, 'student')
    await importCourse(student, oldCode)
    expect(await titleOn(student)).toBe('Grade 5')

    const marko = await launch('maintainer')
    await finishOnboarding(marko, 'teacher')
    await setUpIdentity(marko)
    await marko.evaluate(() => window.preferences.set({ publisherName: 'Marko E2E' }))
    const markoId = await marko.evaluate(() => window.sharing.getCreatorKey())

    await openEditor(ana)
    await ana.click('[data-testid="invite-maintainer"]')
    await ana.fill('[data-testid="maintainer-invitee"]', markoId)
    await ana.click('[data-testid="create-maintainer-invite"]')
    await waitFor(ana, () => Boolean(document.querySelector('[data-testid="maintainer-invite-code"]')?.value))
    const code = await ana.inputValue('[data-testid="maintainer-invite-code"]')
    await ana.getByRole('button', { name: 'Done' }).click()

    await go(marko, '#/my-programs')
    await marko.click('[data-testid="open-join-program"]')
    await marko.fill('[data-testid="maintainer-join-code"]', code)
    await marko.click('[data-testid="maintainer-join"]')
    await waitForText(marko, 'The program appears in My programs', { timeout: 30_000 })
    await marko.getByRole('button', { name: 'Done' }).click()
    await poll(async () => (await infoOn(ana))?.members.length).toBe(2)
  }, 240_000)

  it('once Marko approves, the program moves to a shared code and the student follows it', async () => {
    const [ana, marko, student] = [apps.owner.page, apps.maintainer.page, apps.student.page]
    await ana.locator('[data-testid="open-start-sharing"]').click({ timeout: 30_000 })
    await waitForText(ana, 'Maintain this program together')
    await ana.click('[data-testid="start-sharing"]')
    await ana.locator('[data-testid="maintainers-waiting"]').waitFor({ timeout: 30_000 })

    await approveInApp(marko, async (page) => {
      expect(await bodyText(page)).toContain('“Grade 5”')
      // No version, release notes or preview: a program has none.
      expect(await page.locator('[data-testid="preview-version"]').count()).toBe(0)
      expect(await page.locator('[data-testid="approval-release-notes"]').count()).toBe(0)
    })

    await poll(async () => (await infoOn(ana))?.sharedKey ?? null).not.toBeNull()
    sharedKey = (await infoOn(ana)).sharedKey
    expect(sharedKey).not.toBe(oldCode)
    await poll(() => codeOn(ana)).toBe(sharedKey)
    // Marko's app has it as his own, with the same code.
    await poll(() => codeOn(marko)).toBe(sharedKey)
    const own = (await marko.evaluate(() => window.programs.list('en'))).find((program) => program.id === programId)
    expect(own).toMatchObject({ distribution: 'local', title: 'Grade 5' })
    await poll(() => codeOn(student)).toBe(sharedKey)
  }, 240_000)

  it("Marko's change waits for Ana, then reaches her copy and the student", async () => {
    const [ana, marko, student] = [apps.owner.page, apps.maintainer.page, apps.student.page]
    await publishTitle(marko, 'Grade 5 Math')
    await waitForText(marko, 'Change sent for approval', { timeout: 60_000 })
    await marko.getByRole('button', { name: 'Done' }).click()
    await poll(() => waitingFor(ana)).not.toBeNull()
    expect(await titleOn(student)).toBe('Grade 5')

    await approveInApp(ana, async (page) => expect(await bodyText(page)).toContain('“Grade 5” → “Grade 5 Math”'))
    await poll(() => titleOn(student)).toBe('Grade 5 Math')
    await poll(() => titleOn(ana)).toBe('Grade 5 Math')
    // The student sees both maintainers, each by the name they gave.
    await go(student, `#/programs/${programId}`)
    await waitFor(
      student,
      () => ['Ana E2E', 'Marko E2E'].every((name) => document.querySelector('[data-testid="program-curator"]')?.textContent.includes(name)),
      { timeout: 60_000 },
    )
  }, 240_000)

  it("edits not published yet are kept when another's change goes online; Publish waits for the latest", async () => {
    const [ana, marko] = [apps.owner.page, apps.maintainer.page]
    await publishTitle(marko, 'Grade 5 Mathematics')
    await waitForText(marko, 'Change sent for approval', { timeout: 60_000 })
    await marko.getByRole('button', { name: 'Done' }).click()
    await poll(() => waitingFor(ana)).not.toBeNull()

    // Ana edits hers, without publishing.
    await openEditor(ana)
    await ana.fill('[data-testid="program-title-en"]', 'Ana was here')
    await poll(() => titleOn(ana)).toBe('Ana was here')
    await approveInApp(ana)
    await poll(async () => (await infoOn(ana)).isBehind).toBe(true)
    expect(await titleOn(ana)).toBe('Ana was here')

    await openEditor(ana)
    await ana.locator('[data-testid="program-behind"]').waitFor({ timeout: 30_000 })
    await ana.click('[data-testid="program-publish"]')
    await waitForText(ana, "Couldn't publish the program", { timeout: 30_000 })
    await ana.click('[data-testid="take-latest"]')
    await ana.click('[data-testid="confirm-take-latest"]')
    // The open editor starts over from the latest.
    await waitFor(ana, () => document.querySelector('[data-testid="program-title-en"]')?.value === 'Grade 5 Mathematics', { timeout: 60_000 })
    expect(await ana.locator('[data-testid="program-behind"]').count()).toBe(0)
    expect(await titleOn(ana)).toBe('Grade 5 Mathematics')
    // Lists by its title show the latest too.
    await go(ana, '#/approvals')
    await waitForText(ana, 'Grade 5 Mathematics', { timeout: 10_000 })
  }, 240_000)

  it('Marko can show it on his own channel', async () => {
    const marko = apps.maintainer.page
    await go(marko, '#/my-channel')
    const box = marko.locator('[data-testid="channel-program"]').filter({ hasText: 'Grade 5 Mathematics' }).getByRole('checkbox')
    await box.click({ timeout: 30_000 })
    const channel = () =>
      marko.evaluate(() =>
        window.programs
          .list('en')
          .then((programs) => programs.find((program) => program.kind === 'channel'))
          .then((channel) => channel && window.programs.get(channel.id)),
      )
    await poll(async () => (await channel())?.programs?.map((entry) => entry.code)).toEqual([sharedKey])
  }, 120_000)

  it('is still shared after a restart, and proposes nothing on its own', async () => {
    await close('maintainer')
    const marko = await launch('maintainer', { fresh: false })
    // Opened without the password, this copy can't be removed either (SLJ-285).
    await expect(marko.evaluate((id) => window.programs.remove(id), programId)).rejects.toThrow(/LOCKED:/)
    await poll(() => codeOn(marko)).toBe(sharedKey)
    expect(await infoOn(marko)).toMatchObject({ isBehind: false, proposal: null, role: 'maintainer' })
    expect(fs.existsSync(path.join(data.maintainer, 'programs', programId, 'source.json'))).toBe(false)
  }, 120_000)

  it("Ana's new computer finds the program, follows it to the shared code, and takes it up as owner", async () => {
    await close('owner')
    const ana = await launch('ownerNew', { extraEnv: { ZNAMO_RESTORE_GAP_LIMIT: '3' } })
    await apps.ownerNew.app.evaluate(({ dialog }, filePath) => {
      dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [filePath] })
    }, path.join(ROOT, 'owner.znamo-identity'))
    await finishOnboarding(ana, 'teacher')
    await ana.evaluate(() => window.sharing.chooseIdentityFile())
    expect(await ana.evaluate((password) => window.sharing.restoreIdentity(password), IDENTITY_PASSWORD)).toEqual({ restored: true })
    await poll(() => infoOn(ana), 240_000).toMatchObject({ isBehind: false, quorum: 2, role: 'owner', sharedKey })
    expect(await titleOn(ana)).toBe('Grade 5 Mathematics')
    expect(await codeOn(ana)).toBe(sharedKey)
  }, 300_000)
})
