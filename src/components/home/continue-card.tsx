import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import { useEntryStatus } from "@/components/home/use-entry-status";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { OverflowTooltip } from "@/components/ui/overflow-tooltip";
import { Progress } from "@/components/ui/progress";
import { SectionLabel } from "@/components/ui/section-label";
import { useCourseProgressQuery } from "@/lib/course-progress-queries";
import { useCourseDetailsQuery } from "@/lib/course-queries";
import { useAppState } from "@/lib/use-app-state";
import { firstStepNotDone } from "@znamo/course/course-entry";
import type { CourseDetails } from "@znamo/course/course-package";
import type { CourseProgress } from "@znamo/course/course-progress";
import { buildLessonPath, buildLessonTestPath, getEntryStep } from "@znamo/course/course-utils";
import type { LearnCourseEntry } from "@znamo/course/learn-list";

// The course to go on with, straight to its next lesson or test, or one to
// start when none is in progress (SLJ-283). Its button is Home's only main one.
export function ContinueCard({ entry }: { entry: LearnCourseEntry }) {
  const { t } = useTranslation();
  const { locale } = useAppState();
  const entryStatus = useEntryStatus();
  const { data: course } = useCourseDetailsQuery(entry.id, locale);
  const { data: progress } = useCourseProgressQuery();
  const isNew = entry.status === "not-started";
  const step = course && (isNew ? firstStep(course) : nextStep(course, progress?.courses[entry.id]));
  const label = step && (step.title === null ? t("home.start") : t("home.next", { step: step.isLessonTest ? t("home.lessonTest", { lesson: step.title }) : step.title }));

  return (
    <Card data-testid="home-continue">
      <CardContent className="flex items-center justify-between gap-6">
        <div className="flex min-w-0 flex-col gap-0.5">
          <SectionLabel>{isNew ? t("home.startCourse") : t("home.continue")}</SectionLabel>
          <CardTitle size="lg">
            <span className="line-clamp-2 wrap-anywhere">{entry.title}</span>
          </CardTitle>
          <CardDescription>{entryStatus(entry)}</CardDescription>
        </div>
        {step && (
          <OverflowTooltip
            content={label}
            render={
              <Button
                className="max-w-1/2 shrink"
                data-testid="home-continue-button"
                nativeButton={false}
                render={<Link to={step.path} />}
                size="xl"
              />
            }
          >
            <span className="truncate">{label}</span>
          </OverflowTooltip>
        )}
      </CardContent>
      <CardContent>
        <Progress aria-label={t("home.progress")} value={entry.percent} />
      </CardContent>
    </Card>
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
