import { useTranslation } from "react-i18next";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo } from "react";

import { LessonBody } from "@/components/lesson-body";
import { Button } from "@/components/ui/button";
import { EmptyState, EmptyStateTitle } from "@/components/ui/empty-state";
import { Screen } from "@/components/ui/screen";
import { Spinner } from "@/components/ui/spinner";
import { ScreenHeader, ScreenHeaderContent, ScreenHeaderDescription, ScreenHeaderLeave, ScreenHeaderTitle } from "@/components/ui/screen-header";
import { readCourse, readLesson } from "@/lib/courses";
import { currentLocale } from "@/lib/i18n";
import { coursePath, neighbours, type PathStep, stepRoute } from "@/lib/course-path";
import { progress } from "@/lib/progress";
import { useLoaded } from "@/lib/use-loaded";

// A lesson, full screen on white, with Previous and Next through the whole
// course in its order, tests included (course-path.ts): Next on a lesson
// with a test opens the test. Next at the very end returns to the course.
export default function LessonScreen() {
  const { t } = useTranslation();
  const { courseId, sectionId, lessonId } = useLocalSearchParams<{ courseId: string; sectionId: string; lessonId: string }>();
  const loadedCourse = useLoaded(() => readCourse(courseId, currentLocale()), [courseId]);
  const loadedLesson = useLoaded(() => readLesson(courseId, sectionId, lessonId, currentLocale()), [courseId, sectionId, lessonId]);
  const course = loadedCourse.status === "done" ? loadedCourse.value : null;
  const lesson = loadedLesson.status === "done" ? loadedLesson.value : null;
  const loading = loadedCourse.status === "loading" || loadedLesson.status === "loading";

  const path = useMemo(() => (course ? coursePath(course) : []), [course]);
  const { index, step, previous, next } = neighbours(path, "lesson", sectionId, lessonId);
  const go = (to: PathStep) => router.replace(stepRoute(courseId, to));
  const isShown = lesson !== null && index >= 0;

  useEffect(() => {
    if (isShown) progress.recordOpened(courseId);
  }, [courseId, isShown, lessonId]);

  // Moving past a lesson is what finishes it, as on the desktop.
  const goOn = () => {
    progress.recordStepDone(courseId, lessonId);
    if (next) go(next);
    else router.back();
  };

  const header = (
    <ScreenHeader>
      <ScreenHeaderLeave label={t("mobile.lesson.close")} onPress={() => router.back()} to="close" />
      <ScreenHeaderContent>
        {course && <ScreenHeaderDescription>{`${course.title} · ${step?.sectionTitle ?? ""}`}</ScreenHeaderDescription>}
        {lesson && <ScreenHeaderTitle>{lesson.title}</ScreenHeaderTitle>}
      </ScreenHeaderContent>
    </ScreenHeader>
  );

  if (!course || !lesson || index < 0) {
    return (
      <Screen header={header} surface="page">
        {loading ? (
          <Spinner />
        ) : (
          <EmptyState>
            <EmptyStateTitle>{t("mobile.lesson.notFound")}</EmptyStateTitle>
          </EmptyState>
        )}
      </Screen>
    );
  }

  return (
    <Screen
      footer={
        <>
          <Button disabled={!previous} onPress={() => previous && go(previous)} size="lg" style={{ flex: 1 }} variant="secondary">
            {t("mobile.lesson.previous")}
          </Button>
          <Button onPress={goOn} size="lg" style={{ flex: 1 }}>
            {next ? (next.kind === "test" ? t("mobile.lesson.nextTest") : t("mobile.lesson.next")) : t("mobile.lesson.finish")}
          </Button>
        </>
      }
      header={header}
      surface="page"
    >
      <LessonBody markdown={lesson.markdown} />
    </Screen>
  );
}
