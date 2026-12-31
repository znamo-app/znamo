import { createProgramFollowing, type FollowedProgram, type ProgramFollowingDeps } from '@znamo/course/program-following'
import type { ProgramSharingInfo } from '@znamo/course/program-package'

// Programs online (SLJ-32 phase 2), alongside course-sharing.ts:
// - your programs: Publish puts the program's folder into its own drive, its
//   code from the publishing identity and the program's own number (given at
//   its first Publish, never reused), so it never changes; shared again by its
//   code at every start;
// - imported programs: followed, and replaced with their publisher's latest
//   on their own (packages/course/src/program-following.ts, shared with the
//   phone).

export type ProgramSharingState = {
  // The imported ones (packages/course/src/program-following.ts).
  followed: Record<string, FollowedProgram>
  nextPublicIndex?: number
  // This profile's own channel (SLJ-31), once it has one.
  ownChannelId?: string
  // `publicIndex` is unset for a program this teacher maintains but someone
  // else published first (SLJ-268).
  published: Record<string, { code?: string; publicId?: string; publicIndex?: number; publishedAt?: string }>
}

export type ProgramSharingStore = {
  read(): ProgramSharingState
  write(state: ProgramSharingState): void
}

export type ProgramSharingWorker = Omit<ProgramFollowingDeps['worker'], 'stopSharing'> & {
  getPeers(target: { courseId: string } | { driveKey: string }): Promise<number | null>
  publishProgram(programId: string, programPath: string, publicIndex: number): Promise<{ driveKey: string; publicId: string }>
  seedProgram(programId: string, driveKey: string): Promise<void>
  stopSharing(target: { courseId: string } | { driveKey: string }): Promise<void>
}

export type ProgramSharingDeps = {
  // A program maintained by several people (SLJ-268): electron/maintainers.ts
  // shares it, from its own drive.
  isShared(programId: string): boolean
  now?: () => Date
  // Before publishing: the program's folder as it should go online (images
  // it no longer uses removed). Returns its path.
  prepareForPublish(programId: string): Promise<string>
  applyUpdate: ProgramFollowingDeps['applyUpdate']
  store: ProgramSharingStore
  worker: ProgramSharingWorker
}

// Programs share the worker's published drives with courses under this prefix.
export const PROGRAM_ENTRY_PREFIX = "program:"

export function createProgramSharing(deps: ProgramSharingDeps) {
  const now = deps.now ?? (() => new Date())
  const following = createProgramFollowing({
    applyUpdate: deps.applyUpdate,
    now,
    store: {
      read: () => deps.store.read().followed,
      write: (followed) => deps.store.write({ ...deps.store.read(), followed }),
    },
    worker: deps.worker,
  })

  function update(change: (state: ProgramSharingState) => ProgramSharingState) {
    deps.store.write(change(deps.store.read()))
  }

  // The program's number among this publisher's programs: given at its first
  // Publish and kept, so its code never changes; never reused after removal.
  function publicIndexFor(programId: string): number {
    const state = deps.store.read()
    const known = state.published[programId]?.publicIndex
    if (typeof known === "number") return known

    const index = state.nextPublicIndex ?? 0
    update((current) => ({
      ...current,
      nextPublicIndex: index + 1,
      published: { ...current.published, [programId]: { publicIndex: index } },
    }));
    return index
  }

  return {
    // Puts the program's current state online (identity unlocked: main checks
    // first). Returns its code.
    async publish(programId: string): Promise<{ code: string }> {
      const publicIndex = publicIndexFor(programId)
      const programPath = await deps.prepareForPublish(programId)
      const { driveKey, publicId } = await deps.worker.publishProgram(programId, programPath, publicIndex)
      update((state) => ({
        ...state,
        published: {
          ...state.published,
          [programId]: { code: driveKey, publicId, publicIndex, publishedAt: now().toISOString() },
        },
      }))
      return { code: driveKey }
    },

    async getInfo(programId: string, currentCourseIds: string[]): Promise<ProgramSharingInfo> {
      const state = deps.store.read()
      const followed = state.followed[programId]
      const published = state.published[programId]
      const code = followed?.driveKey ?? published?.code ?? null
      const peers = code
        ? await deps.worker
            .getPeers(followed || deps.isShared(programId) ? { driveKey: code } : { courseId: PROGRAM_ENTRY_PREFIX + programId })
            .catch(() => null)
        : null
      return {
        code,
        kind: followed ? "imported" : "local",
        newCourseIds: followed ? following.newCourseIds(programId, currentCourseIds) : [],
        peers,
        publishedAt: published?.publishedAt ?? null,
      }
    },

    // At startup: your published programs shared again by their code (no
    // identity needed for that), imported ones followed.
    async start(): Promise<void> {
      const state = deps.store.read()
      await Promise.all([
        ...Object.entries(state.published)
          .filter(([programId, entry]) => entry.code && !deps.isShared(programId))
          .map(([programId, entry]) =>
            deps.worker.seedProgram(programId, entry.code!).catch((error) => {
              console.error(`[program-sharing] sharing ${programId} failed:`, error)
            }),
          ),
        following.start(),
      ])
    },

    // Restoring (SLJ-32): a program of yours found again with the restored
    // identity and landed here. Its number stays taken, and it's shared again
    // by its code (Publish works on top of the history found).
    adoptRestored({ driveKey, programId, publicId, publicIndex }: { driveKey: string; programId: string; publicId: string; publicIndex: number }) {
      update((state) => ({
        ...state,
        nextPublicIndex: Math.max(state.nextPublicIndex ?? 0, publicIndex + 1),
        published: { ...state.published, [programId]: { code: driveKey, publicId, publicIndex } },
      }))
      if (deps.isShared(programId)) return
      void deps.worker.seedProgram(programId, driveKey).catch((error) => {
        console.error(`[program-sharing] sharing ${programId} failed:`, error)
      })
    },

    // A program maintained by several people (SLJ-268) is online at `code`: its
    // code from now on, on every maintainer's device.
    adoptShared(programId: string, code: string) {
      update((state) => ({
        ...state,
        published: { ...state.published, [programId]: { ...state.published[programId], code, publishedAt: now().toISOString() } },
      }))
    },

    // Whether any program is online with this profile's identity.
    hasPublished(): boolean {
      return Object.values(deps.store.read().published).some((entry) => Boolean(entry.code))
    },

    // The program was removed from this device: stop sharing or following it.
    async forget(programId: string): Promise<void> {
      await following.forget(programId)
      if (deps.store.read().published[programId]?.code) {
        await deps.worker.stopSharing({ courseId: PROGRAM_ENTRY_PREFIX + programId }).catch(() => {})
      }
      update((current) => {
        // A published program's number stays taken (its code stays unique).
        const published = { ...current.published }
        const publicIndex = published[programId]?.publicIndex
        delete published[programId]
        if (publicIndex !== undefined) published[programId] = { publicIndex }
        return { ...current, published }
      })
    },

    markSeen: following.markSeen,
    newCourseIds: following.newCourseIds,
    onDriveChanged: following.onDriveChanged,
    recordImport: following.recordImport,
  }
}

export type ProgramSharingService = ReturnType<typeof createProgramSharing>
