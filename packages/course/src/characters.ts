// Characters as people see them: an emoji (even 👨‍👩‍👧) counts as one, and
// Cyrillic and Latin count the same.
//
// `Intl.Segmenter` splits them exactly. The phone's JavaScript engine (Hermes)
// doesn't have it, so there a pattern does it: a flag, an emoji with what's
// joined to it, a letter with its accents. It covers what people type here
// (Latin, Cyrillic, emoji), not every script's rules.
const PATTERN =
  /\p{Regional_Indicator}{2}|\p{Extended_Pictographic}[\p{Emoji_Modifier}\uFE0F]*(?:\u200D\p{Extended_Pictographic}[\p{Emoji_Modifier}\uFE0F]*)*|\P{M}\p{M}*|\p{M}+/gsu;

export function splitCharactersByPattern(text: string): string[] {
  return text.match(PATTERN) ?? [];
}

const segmenter = typeof Intl.Segmenter === "function" ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;

export function splitCharacters(text: string): string[] {
  return segmenter ? Array.from(segmenter.segment(text), ({ segment }) => segment) : splitCharactersByPattern(text);
}

export function countCharacters(text: string): number {
  return splitCharacters(text).length;
}
