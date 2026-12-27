import { describe, expect, it } from "vitest";

import { countCharacters, splitCharacters, splitCharactersByPattern } from "./characters";

describe("characters", () => {
  it("count as people see them", () => {
    expect(countCharacters("Razlomci")).toBe(8);
    expect(countCharacters("Разломци")).toBe(8);
    expect(countCharacters("👨‍👩‍👧 family")).toBe(8);
    expect(countCharacters("")).toBe(0);
  });

  // The phone has no Intl.Segmenter: the pattern must agree with it.
  it.each(["Ana Petrović", "Đorđe", "Ђорђе", "c\u030Cas", "😺", "👨‍👩‍👧 family", "👍🏽ok", "🇷🇸🇭🇷", "❤️!", "★Ana★", "2️⃣ 7", "a\nb", ""])(
    "are split the same without Intl.Segmenter: %j",
    (text) => expect(splitCharactersByPattern(text)).toEqual(splitCharacters(text)),
  );
});
