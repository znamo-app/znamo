import { shareCodeFromText } from "@znamo/course/app-links";
import { useLinkingURL } from "expo-linking";

// A course's link tapped while no profile was open: it waits for whoever is
// picked or set up next. One that came while a profile was open was opened by
// the router then, and is nobody else's.
let seen: string | null = null;

export function usePendingLink(): { code: string | null; link: string | null } {
  const link = useLinkingURL();
  return { code: link === null || link === seen ? null : shareCodeFromText(link), link };
}

export function markLinkSeen(link: string | null): void {
  seen = link;
}
