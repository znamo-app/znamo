import type * as React from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { CourseSummary } from "@znamo/course/course-package";
import { PublishedBy } from "@/components/publishers/publisher-name";
import { formatShortDate } from "@/lib/format-date";
import { useAppState } from "@/lib/use-app-state";
import { localeCodesText } from "@znamo/course/locale";
import { useNewTabLink } from "@/lib/use-new-tab-link";

type CourseCardProps = {
  course: CourseSummary;
  href: string;
  // An icon before the title (published / local / changed).
  leading?: React.ReactNode;
  // The Cards view's small card (SLJ-64): the design system's small Card,
  // without the commit date, version and languages.
  compact?: boolean;
};

export function CourseCard({ compact = false, course, href, leading }: CourseCardProps) {
  const { t } = useTranslation();
  const { locale } = useAppState();
  const newTabLink = useNewTabLink(href);

  return (
    <Card className="min-w-0 overflow-hidden" data-testid={compact ? "course-card-compact" : "course-card"} size={compact ? "sm" : "default"}>
      <CardContent className="min-w-0">
        <CardHeader className="min-w-0">
          <CardTitle className="flex min-w-0 flex-wrap items-center gap-x-2">
            {leading}
            <Link className="min-w-0 wrap-break-word transition-colors hover:text-foreground" to={href} {...newTabLink}>
              {course.title}
            </Link>
            {!compact && course.lastCutAt && (
              <CardDescription
                className="text-xs font-normal"
                title={t("myCourses.lastCommitted", {
                  date: new Date(course.lastCutAt).toLocaleString(locale),
                })}
              >
                {formatShortDate(course.lastCutAt, locale)}
              </CardDescription>
            )}
          </CardTitle>
          {course.publishedBy.length > 0 && (
            <CardDescription data-testid="course-publisher">
              <PublishedBy publishers={course.publishedBy} />
            </CardDescription>
          )}
          <CardDescription>{course.description}</CardDescription>
          <div className="flex min-w-0 flex-wrap gap-2">
            {course.isBuiltIn && (
              <Badge variant="secondary">{t("home.builtInBadge")}</Badge>
            )}
            {!compact && (
            <Tooltip>
              <TooltipTrigger
                render={
                  <Badge
                    className="font-normal"
                    variant={course.versionBadge.kind === "draft" ? "warning" : "secondary"}
                  >
                    {course.versionBadge.kind === "draft"
                      ? t("courseSearch.draftBadge")
                      : t("courseSearch.version", { version: course.versionBadge.version })}
                  </Badge>
                }
              />
              <TooltipContent side="bottom">
                {course.versionBadge.kind === "draft"
                  ? t("courseSearch.draftBadgeTooltip")
                  : t("courseSearch.versionTooltip")}
              </TooltipContent>
            </Tooltip>
            )}
            {!compact && (
            <Badge className="max-w-full" variant="secondary">
              <span aria-label={t("courseSearch.localesLabel")}>
                {localeCodesText(course.supportedLocales)}
              </span>
            </Badge>
            )}
          </div>
        </CardHeader>
      </CardContent>
    </Card>
  );
}
