import { useTranslation } from "react-i18next";

import { Badge } from "@/components/ui/badge";
import type { HomeItem } from "@/lib/use-home-list";

// What's worth knowing before opening it: a newer version of a course (SLJ-39),
// courses added to a program since the student last looked, and which course
// came with the app.
export function HomeItemBadges({ item }: { item: HomeItem }) {
  const { t } = useTranslation();

  if (item.kind === "program") {
    return (
      item.program.newCourseCount > 0 && (
        <Badge data-testid="home-program-new" variant="info">
          {t("programSharing.newCourses", { count: item.program.newCourseCount })}
        </Badge>
      )
    );
  }

  const { course, update } = item;
  return (
    <>
      {update && (
        <Badge data-testid="course-update-badge" variant={update.kind === "recommended" ? "warning" : "info"}>
          {update.kind === "recommended"
            ? t("courseUpdates.recommendedBadge", { version: update.version })
            : t("courseUpdates.availableBadge", { version: update.version })}
        </Badge>
      )}
      {course.isBuiltIn && <Badge variant="secondary">{t("home.builtInBadge")}</Badge>}
    </>
  );
}
