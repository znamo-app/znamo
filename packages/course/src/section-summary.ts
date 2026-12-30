import { countCharacters, splitCharacters } from "./characters";

// The section summary (SLJ-45): one line describing a section, shown wherever
// sections are listed. Stored as each locale's `description`.
export const SECTION_SUMMARY_MAX_LENGTH = 128;

// For lists: a summary longer than the limit (older courses' descriptions)
// is cut off with "…"; the text itself is never changed.
export function truncateSummary(text: string, max = SECTION_SUMMARY_MAX_LENGTH): string {
  if (countCharacters(text) <= max) {
    return text;
  }

  const kept = splitCharacters(text).slice(0, max - 1);
  return `${kept.join("").trimEnd()}…`;
}
