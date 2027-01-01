import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import { HomeItemCover } from "@/components/home/home-item-cover";
import { useEntryStatus } from "@/components/home/use-entry-status";
import { Button } from "@/components/ui/button";
import { CardDescription, CardTitle } from "@/components/ui/card";
import { OverflowTooltip } from "@/components/ui/overflow-tooltip";
import { LabeledProgress } from "@/components/ui/progress";
import { useCourseProgressQuery } from "@/lib/course-progress-queries";
import { useCourseDetailsQuery } from "@/lib/course-queries";
import { useAppState } from "@/lib/use-app-state";
import { type HomeCourse, homeItemPath } from "@/lib/use-home-list";
import { firstStepNotDone } from "@znamo/course/course-entry";
import type { CourseDetails } from "@znamo/course/course-package";
import type { CourseProgress } from "@znamo/course/course-progress";
import { buildLessonPath, buildLessonTestPath, getEntryStep } from "@znamo/course/course-utils";

// A course in one low row, with a button straight to its next lesson or test,
// or to its first one (SLJ-283). The name opens the course's page. A finished
// course has no button.
export function ContinueRow({ item, variant }: { item: HomeCourse; variant: "default" | "secondary" }) {
  const { t } = useTranslation();
  const { locale } = useAppState();
  const entryStatus = useEntryStatus();
  const { entry } = item;
  const { data: course } = useCourseDetailsQuery(entry.id, locale);
  const { data: progress } = useCourseProgressQuery();
  const isNew = entry.status === "not-started";
  const step = course && (isNew ? firstStep(course) : nextStep(course, progress?.courses[entry.id]));
  const nextTitle = step?.title && (step.isLessonTest ? t("home.lessonTest", { lesson: step.title }) : step.title);
  // Its program isn't named here: there's no room for it.
  const status = entryStatus({ ...entry, programTitle: null });
  const line = isNew ? status : nextTitle && t("home.next", { step: nextTitle });

  return (
    <div className="flex items-center gap-3.5">
      <HomeItemCover item={item} />
      <OverflowTooltip
        content={
          <>
            {entry.title}
            {line && <br />}
            {line}
          </>
        }
        render={<Link className="flex min-w-0 flex-1 flex-col" to={homeItemPath(item)} />}
      >
        <CardTitle>
          <span className="block truncate">{entry.title}</span>
        </CardTitle>
        {line && (
          <CardDescription className="truncate">{line}</CardDescription>
        )}
      </OverflowTooltip>
      {!isNew && <LabeledProgress className="w-45 shrink-0" label={status} value={entry.percent} />}
      {step && (
        <Button
          className="shrink-0 px-3.5"
          data-testid="home-continue-button"
          nativeButton={false}
          render={<Link to={step.path} />}
          size="lg"
          variant={variant}
        >
          {isNew ? t("home.start") : t("home.continue")}
        </Button>
      )}
    </div>
  );
}

// `title` is null for a course's start, which may be a section's intro.
type Step = { isLessonTest: boolean; path: string; title: string | null };

// Where the course page's Start goes too.
function firstStep(course: CourseDetails): Step | null {
  const step = getEntryStep(course);
  if (!step) return null;
  const path = step.kind === "lesson" ? buildLessonPath(course.id, step.id) : buildLessonTestPath(course.id, step.id);
  return { isLessonTest: false, path, title: null };
}

// The first lesson or test not done: someone who skipped ahead goes back to
// what they missed, as with Resume on the course page.
function nextStep(course: CourseDetails, progress: CourseProgress | undefined): Step | null {
  const step = firstStepNotDone(course.sections, progress);
  if (!step) return null;
  const lessonId = step.kind === "lesson" ? step.id : step.lessonId;
  const lesson = course.sections.flatMap(({ lessons }) => lessons).find(({ id }) => id === lessonId);
  const test = course.sections.flatMap(({ tests }) => tests).find(({ id }) => id === step.id);
  return {
    isLessonTest: step.kind === "test" && Boolean(lesson),
    path: step.kind === "lesson" ? buildLessonPath(course.id, lessonId) : buildLessonTestPath(course.id, lessonId),
    title: (lesson ?? test)?.title ?? null,
  };
}
