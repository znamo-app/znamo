// The desktop's profiles (SLJ-57), as its window and main process tell each
// other about them. What a profile is (names, ids, profile.json) is shared
// with the phone: @znamo/profile. The folders are managed by electron/profiles.ts.

import type { ProfileSummary } from "@znamo/profile/profile";

export type ProfilesState = {
  // The profile this window runs in, or null in the launcher (choosing or
  // creating a profile).
  active: ProfileSummary | null;
  // Every profile on this computer, the last used one first.
  profiles: ListedProfile[];
};

// `hasPassword`: it has a publishing identity, whose password is asked for
// when it opens (SLJ-284). The password is for publishing: it doesn't lock the
// profile.
export type ListedProfile = ProfileSummary & { hasPassword: boolean };

// How to open a profile that has a password.
export type OpenProfileWith = { password: string } | { withoutPublishing: true };

export type OpenProfileResult = { opened: true } | { error: "passwordRequired" | "wrongPassword" };

// ─── Removing a profile (SLJ-61) ────────────────────────────────────────────

// What removing the open profile would delete, for the confirmation dialog.
export type ProfileRemovalSummary = {
  // Courses made in this profile, and how many of them never went online
  // (they exist nowhere else).
  coursesMade: number;
  coursesNeverPublished: number;
  // It has a publishing identity: removing needs its password.
  hasIdentity: boolean;
  // Courses put online with that identity from this profile. With
  // `identityRestored`, more may have been published from another computer.
  coursesPublished: number;
  identityRestored: boolean;
};

export type RemoveProfileResult = { removed: true } | { error: "passwordRequired" | "wrongPassword" };
