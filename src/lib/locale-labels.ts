import type { Locale } from "@/lib/i18n";

// Each language is named in its own script, so a Serbian reader recognises
// "Srpski" (Latin) and "Српски" (Cyrillic) whichever one the app is in.
export const localeLabelKeys: Record<Locale, string> = {
  en: "language.english",
  sr: "language.serbian",
  "sr-Cyrl": "language.serbianCyrillic",
};
