import type { ProgramSummary } from "@znamo/course/program-package";

// The sidebar has room for a few channels; the rest are behind "Show all".
export const SIDEBAR_CHANNELS = 5;

// The channels the student follows, in the sidebar's order: those with
// something new, then the starred ones, then the rest as the list has them
// (last changed first).
export function followedChannels(programs: ProgramSummary[], isFavorite: (channelId: string) => boolean): ProgramSummary[] {
  const rank = (channel: ProgramSummary) => (channel.newCourseCount > 0 ? 0 : isFavorite(channel.id) ? 1 : 2);
  return programs
    .filter((program) => program.kind === "channel" && program.distribution === "imported")
    .sort((left, right) => rank(left) - rank(right));
}
