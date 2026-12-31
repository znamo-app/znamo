// SLJ-283: the sidebar's shortcuts and its bottom row: followed channels (the
// new ones first, five of them, then Show all), the menu under your name, and
// the app's language beside it, without flags.

import fs from 'node:fs'
import path from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { launchApp } from './launch.mjs'
import { recordFailures } from './failures.mjs'

const USER_DATA = '/tmp/znamo-e2e-sidebar'
const NAMES = ['Ada', 'Boole', 'Curie', 'Darwin', 'Euler', 'Franklin', 'A channel whose name is far too long for the sidebar']
const channelId = (index) => `followedchannel${"abcdefg"[index]}`

let harness

recordFailures(import.meta.filename, () => ({ app: harness }))

// Channels as they are on disk once followed, without a network.
function writeFollowedChannels(dataDir) {
  const followed = {}
  NAMES.forEach((title, index) => {
    const id = channelId(index)
    const folder = path.join(dataDir, 'programs', id)
    fs.mkdirSync(folder, { recursive: true })
    fs.writeFileSync(
      path.join(folder, 'program.json'),
      JSON.stringify({
        banner: null,
        courses: [],
        defaultLocale: 'en',
        formatVersion: 1,
        id,
        kind: 'channel',
        locales: { en: { description: '', title } },
        logo: null,
        // Only a program is new on it: that counts too.
        programs:
          title === 'Franklin'
            ? [{ code: 'y'.repeat(52), programId: 'newprogramaaaaaa', snapshot: { defaultLocale: 'en', locales: { en: { description: '', title: 'New' } }, supportedLocales: ['en'] } }]
            : [],
        supportedLocales: ['en'],
        theme: null,
        updatedAt: new Date(Date.UTC(2026, 0, 20 - index)).toISOString(),
      }),
    )
    fs.writeFileSync(path.join(folder, 'source.json'), JSON.stringify({ publisherId: 'y'.repeat(52), publisherName: title }))
    followed[id] = { driveKey: String(index).repeat(64), followedSince: '2026-01-01T00:00:00.000Z', publisherId: 'y'.repeat(52), seenCourseIds: [] }
  })
  fs.writeFileSync(path.join(dataDir, 'program-sharing.json'), JSON.stringify({ followed, published: {} }))
}

beforeAll(async () => {
  harness = await launchApp({ userData: USER_DATA })
  await harness.page.evaluate(() =>
    window.preferences.set({ category: 'other', locale: 'en', nickname: 'E2E', persona: 'course-boy', role: 'teacher' }),
  )
  const { dataDir } = harness
  await harness.close()
  writeFollowedChannels(dataDir)
  harness = await launchApp({ fresh: false, userData: USER_DATA })
  await harness.page.locator('[data-testid="sidebar-channels"]').waitFor({ timeout: 20_000 })
}, 120_000)

afterAll(async () => {
  await harness?.close()
})

describe('sidebar', () => {
  const channels = () => harness.page.locator('[data-testid="sidebar-channels"] a')
  const names = () => channels().locator('> span:last-child').allTextContents()

  it('shows five followed channels, the one with something new first, and the rest on Show all', async () => {
    const { page } = harness
    await expect.poll(names).toEqual(['Franklin', 'Ada', 'Boole', 'Curie', 'Darwin'])
    expect(await channels().first().getAttribute('aria-label')).toBe('Franklin, something new')
    await page.getByRole('button', { name: 'Show all' }).click()
    await expect.poll(names).toEqual(['Franklin', ...NAMES.filter((name) => name !== 'Franklin')])
  })

  it('shows a name that is cut short in full on keyboard focus, and not one that fits', async () => {
    const { page } = harness
    const tooltip = page.locator('[data-slot="tooltip-content"]')
    // The mouse is still where Show all was: over a channel now.
    await page.mouse.move(700, 500)
    await channels().nth(5).focus()
    await page.keyboard.press('Tab')
    await expect.poll(() => tooltip.allTextContents()).toEqual([NAMES[6]])
    await page.keyboard.press('Shift+Tab')
    await expect.poll(() => tooltip.count()).toBe(0)
  })

  it("a channel isn't new once it's been opened", async () => {
    const { page } = harness
    await channels().first().click()
    await expect.poll(() => page.evaluate(() => location.hash)).toBe(`#/channels/${channelId(5)}`)
    await expect.poll(() => page.locator('[data-testid="sidebar-channels"] [data-slot="indicator-dot"]').count()).toBe(0)
    expect(await page.locator('[data-testid="sidebar-channels"] a[data-active]').textContent()).toContain('Franklin')
  })

  it('opens the menu under your name: edit the name, About, no Log out', async () => {
    const { page } = harness
    // At the window's bottom edge, not above the status bar.
    const gap = () =>
      page.evaluate(() => innerHeight - document.querySelector('[data-testid="app-menu"]').getBoundingClientRect().bottom)
    expect(await gap()).toBeLessThan(16)
    await page.locator('[data-testid="app-menu"]').click()
    const items = page.locator('[data-slot="dropdown-menu-item"]')
    await expect.poll(() => items.allTextContents()).toEqual(['Edit profile', 'Settings', 'Switch profile', 'About Znamo'])

    await page.locator('[data-testid="menu-edit-profile"]').click()
    const dialog = page.locator('[data-testid="edit-profile"]')
    await dialog.locator('#settings-profile-name').fill('Ana')
    await dialog.getByRole('button', { name: 'Done' }).click()
    await dialog.waitFor({ state: 'hidden' })
    await expect.poll(() => page.locator('[data-testid="sidebar-profile-name"]').textContent()).toBe('Ana')

    await page.locator('[data-testid="app-menu"]').click()
    await page.locator('[data-testid="menu-about"]').click()
    const { version } = JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, '../package.json'), 'utf8'))
    await expect.poll(() => page.locator('[data-testid="about"]').textContent()).toContain(`Version ${version}`)
    await page.keyboard.press('Escape')
    await page.locator('[data-testid="about"]').waitFor({ state: 'hidden' })
  })

  it("changes the app's language, each named in its own words and without a flag", async () => {
    const { page } = harness
    const button = page.locator('[data-testid="language-menu"]')
    expect(await button.textContent()).toBe('EN')
    await button.click()
    const options = page.locator('[role="menuitemradio"]')
    await expect.poll(() => options.allTextContents()).toEqual(['English', 'Srpski', 'Српски'])
    await options.nth(2).click()
    await expect.poll(() => button.textContent()).toBe('СР')
    await expect.poll(() => page.locator('[data-testid="sidebar-channels"]').textContent()).toContain('Канали')
    expect((await page.evaluate(() => window.preferences.get())).locale).toBe('sr-Cyrl')
  })
})
