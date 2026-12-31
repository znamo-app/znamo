// The programs and channels a student imported (SLJ-32, SLJ-31), followed by
// their code: replaced with their publisher's latest on their own whenever it
// changes (no versions to keep or offer: a program is just its latest list).
// One whose drive says it moved (SLJ-268: it became a program maintained by
// several people, or its maintainers changed) is followed to its new code.
//
// Used by the desktop (electron/program-sharing.ts) and the phone
// (mobile/src/lib/following.ts), each with its own store and worker.

export type FollowedProgram = {
  driveKey: string;
  followedSince: string;
  // Codes it had before it moved, still shared so others who were offline
  // find the notice there.
  previousDriveKeys?: string[];
  publisherId: string;
  // What's in it that the student has already seen (on its page, or when it
  // was imported); anything else is shown as new. Course ids, and for a
  // channel on the phone also its programs'.
  seenCourseIds?: string[];
};

export type ProgramFollowingDeps = {
  // Replaces the program with its publisher's latest (the worker mirrors the
  // drive into a copy, which is validated and swapped in).
  applyUpdate(programId: string, driveKey: string): Promise<void>;
  now?: () => Date;
  store: {
    read(): Record<string, FollowedProgram>;
    write(followed: Record<string, FollowedProgram>): void;
  };
  worker: {
    // Where the program's drive says it continues, if it moved.
    checkUpdate(driveKey: string): Promise<{ movedTo?: string | null }>;
    followCourse(driveKey: string): Promise<void>;
    stopSharing(target: { driveKey: string }): Promise<void>;
  };
};

// How many moves one look follows: a bound on a chain of notices read from
// the network.
const MAX_MOVES = 10;

export function createProgramFollowing({ applyUpdate, now = () => new Date(), store, worker }: ProgramFollowingDeps) {
  const applying = new Map<string, Promise<void>>();
  // Changed again while its update was being applied: look once more after.
  const changedMeanwhile = new Set<string>();

  // Nothing happens to one that was forgotten meanwhile.
  function change(programId: string, changed: (followed: FollowedProgram) => FollowedProgram) {
    const all = store.read();
    if (all[programId]) store.write({ ...all, [programId]: changed(all[programId]) });
  }

  // Follows the program to where its drive says it continues, if it moved.
  // Returns the code to take its latest from.
  async function followMoves(programId: string): Promise<string | null> {
    for (let moves = 0; ; moves += 1) {
      const followed = store.read()[programId];
      if (!followed) return null;
      const { movedTo } = await worker.checkUpdate(followed.driveKey);
      const known = [followed.driveKey, ...(followed.previousDriveKeys ?? [])];
      if (!movedTo || known.includes(movedTo) || moves >= MAX_MOVES) return followed.driveKey;
      await worker.followCourse(movedTo);
      change(programId, (current) => ({ ...current, driveKey: movedTo, previousDriveKeys: known }));
    }
  }

  // Takes the publisher's latest, one update at a time per program.
  function takeLatest(programId: string) {
    if (applying.has(programId)) {
      changedMeanwhile.add(programId);
      return;
    }
    const run = (async () => {
      do {
        changedMeanwhile.delete(programId);
        const driveKey = await followMoves(programId);
        if (driveKey) await applyUpdate(programId, driveKey);
      } while (changedMeanwhile.has(programId));
    })()
      .catch((error) => console.error(`[program-following] updating ${programId} failed:`, error))
      .finally(() => {
        applying.delete(programId);
        if (changedMeanwhile.delete(programId)) takeLatest(programId);
      });
    applying.set(programId, run);
  }

  async function follow(programId: string, driveKey: string) {
    await worker.followCourse(driveKey).catch((error) => {
      console.error(`[program-following] following ${programId} failed:`, error);
    });
  }

  return {
    // At startup, also the codes a program had before it moved. Then each
    // one's latest is taken, in the background: a change that arrived just
    // before the app closed isn't told about again.
    async start(): Promise<void> {
      await Promise.all(
        Object.entries(store.read()).map(async ([programId, { driveKey, previousDriveKeys = [] }]) => {
          await Promise.all([driveKey, ...previousDriveKeys].map((key) => follow(programId, key)));
          takeLatest(programId);
        }),
      );
    },

    // A program just imported (the worker landed it under programs/): nothing
    // in it is new yet.
    recordImport({ driveKey, programId, publisherId }: { driveKey: string; programId: string; publisherId: string }, courseIds: string[]) {
      const all = store.read();
      if (all[programId]) return;
      store.write({ ...all, [programId]: { driveKey, followedSince: now().toISOString(), publisherId, seenCourseIds: courseIds } });
    },

    // What the student hasn't seen yet (added by its publisher since). None
    // for a program that isn't followed.
    newCourseIds(programId: string, currentCourseIds: string[]): string[] {
      const seen = store.read()[programId]?.seenCourseIds;
      return seen ? currentCourseIds.filter((courseId) => !seen.includes(courseId)) : [];
    },

    // The student has seen what's in the program now (opened its page).
    markSeen(programId: string, courseIds: string[]) {
      change(programId, (followed) => ({ ...followed, seenCourseIds: courseIds }));
    },

    // A followed drive changed: if it's a program's, take its latest.
    onDriveChanged(driveKey: string): void {
      const entry = Object.entries(store.read()).find(([, followed]) => followed.driveKey === driveKey);
      if (entry) takeLatest(entry[0]);
    },

    // Removed from this device, or unfollowed.
    async forget(programId: string): Promise<void> {
      const { [programId]: followed, ...rest } = store.read();
      if (!followed) return;
      store.write(rest);
      for (const driveKey of [followed.driveKey, ...(followed.previousDriveKeys ?? [])]) {
        await worker.stopSharing({ driveKey }).catch(() => {});
      }
    },
  };
}

export type ProgramFollowing = ReturnType<typeof createProgramFollowing>;
