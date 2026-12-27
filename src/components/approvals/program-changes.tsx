import { useTranslation } from "react-i18next";

import { CardDescription } from "@/components/ui/card";
import type { ProgramChange } from "@znamo/course/program-changes";

// What a proposed change does to a program (SLJ-268), one line each: worked
// out on this device from the program online now and the proposed one.
export function ProgramChanges({ changes }: { changes: ProgramChange[] }) {
  const { t } = useTranslation();
  const language = (locale: string) => t(`programs.language.${locale}`);

  function describe(change: ProgramChange): string {
    const key = `maintainers.programChange.${change.kind}`;
    switch (change.kind) {
      case "title":
      case "description":
        return t(key, { after: change.after, before: change.before, language: language(change.locale) });
      case "languages":
        return t(key, { after: change.after.map(language).join(", "), before: change.before.map(language).join(", ") });
      case "course-added":
      case "course-removed":
      case "course-code":
      case "course-details":
        return t(key, { title: change.title });
      default:
        return t(key);
    }
  }

  if (changes.length === 0) return <CardDescription>{t("maintainers.programChange.none")}</CardDescription>;
  return (
    <ul className="flex list-disc flex-col gap-1 pl-5" data-testid="program-changes">
      {changes.map((change, index) => (
        <li className="break-words whitespace-pre-line" data-kind={change.kind} key={index}>
          {describe(change)}
        </li>
      ))}
    </ul>
  );
}
