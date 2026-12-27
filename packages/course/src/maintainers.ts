import type { CourseChangelogEntry } from "./course-package"
import type { ProgramChange } from "./program-changes"

// Courses maintained by several publishers (SLJ-11): what the renderer sees.
// The main process decides (electron/maintainers.ts); a version goes online
// only when more than half of the maintainers approve it. Programs are
// maintained the same way (SLJ-268).

// What the maintainers calls are about: a course or a program.
export type SharedKind = "course" | "program"
export type MaintainedTarget = { courseId: string } | { programId: string }

// A course's maintainers, as its editor shows them.
export type MaintainersInfo = {
  // Notes from maintainers who asked for changes to our proposal, by
  // publisher id.
  changesRequested: Record<string, string>
  members: { publisherId: string }[]
  // The owner's: who joined with an invite since the course is shared, and
  // becomes a maintainer once a change adding them is approved (SLJ-70).
  pending: { publisherId: string }[]
  // Our version waiting for approval, or our change of maintainers, if any.
  proposal: {
    change: { members: { publisherId: string }[]; quorum: number } | null
    hash: string
    version: string
  } | null
  // What's online now isn't what this copy was made from. It isn't taken on
  // its own: this copy has edits, or a course's editor is open (SLJ-268,
  // SLJ-269). Publish waits until the latest is taken, which replaces them.
  isBehind: boolean
  // How many must approve a version.
  quorum: number
  // Removed from the maintainers by a change (SLJ-70).
  removed: boolean
  role: "maintainer" | "owner"
  // A program's: which of the others' versions this copy last took, if any.
  // An editor opened before that holds an older program.
  takenVersion: string | null
  // The shared course's code, once it's online.
  sharedKey: string | null
}

// The Approvals page's groups (SLJ-109).
export const APPROVAL_GROUPS = [
  "waiting-for-you",
  "waiting-for-others",
  "changes-requested",
  "approved",
  "replaced",
] as const
export type ApprovalGroup = (typeof APPROVAL_GROUPS)[number]

// A version proposed for a shared course, anyone's, waiting or decided.
export type ApprovalItem = {
  // Publisher ids of the maintainers who approved it (its proposer too).
  approvedBy: string[]
  changesRequested: { note: string; publisherId: string }[]
  // The course's id on this device, or the program's (`kind`).
  courseId: string | null
  kind: SharedKind
  // When it went online or was replaced (ms), null while waiting.
  decidedAt: number | null
  // Its proposer's publisher id.
  from: string
  group: ApprovalGroup
  hash: string
  // Proposed by this profile.
  mine: boolean
  // Maintainers who haven't approved it yet, while it waits.
  missing: string[]
  proposedAt: number
  publicId: string
  // How many must approve it.
  quorum: number
  // The course's title, as the proposal names it.
  title: string | null
  version: string
  // Withdrawn by its proposer (SLJ-110); in the Replaced group.
  withdrawn: boolean
  // A change of maintainers or the rule (SLJ-70), instead of a new version:
  // who it adds and removes, the rule before and after, and who of the new
  // maintainers approved it (`approvedBy` and `quorum` above count the
  // current ones).
  change: {
    added: string[]
    approvedBy: string[]
    // How many maintainers after the change, and before.
    count: number
    missing: string[]
    previousCount: number
    previousQuorum: number
    quorum: number
    removed: string[]
  } | null
}

// Every proposal, and how many shared courses this profile maintains.
export type ApprovalsList = { items: ApprovalItem[]; maintained: number }

export type ProposalChange = { kind: "added" | "changed" | "removed"; path: string }

// A proposal's review: its release notes since the version online now (the
// author's notes and changes in course terms), and the files it changes.
export type ProposalReview = {
  changes: ProposalChange[]
  // A program's (SLJ-268): what changes, worked out on this device. Null for
  // a course.
  programChanges: ProgramChange[] | null
  releaseNotes: CourseChangelogEntry[]
  version: string
}
