import { useTranslation } from "react-i18next";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";

import { TestPlayer } from "@/components/test-player";
import { Alert } from "@/components/ui/alert";
import { EmptyState, EmptyStateTitle } from "@/components/ui/empty-state";
import { Screen } from "@/components/ui/screen";
import { Spinner } from "@/components/ui/spinner";
import { ScreenHeader, ScreenHeaderLeave } from "@/components/ui/screen-header";
import { coursePath, neighbours, stepRoute } from "@/lib/course-path";
import { readCourse, readTest } from "@/lib/courses";
import { currentLocale } from "@/lib/i18n";
import { progress } from "@/lib/progress";
import { useLoaded } from "@/lib/use-loaded";

// A lesson's test (test-<…>) or a section's own test (section-test-<…>).
export default function TestScreen() {
  const { t } = useTranslation();
  const { courseId, sectionId, testId } = useLocalSearchParams<{ courseId: string; sectionId: string; testId: string }>();
  const loaded = useLoaded(() => readTest(courseId, sectionId, testId, currentLocale()), [courseId, sectionId, testId]);
  const loadedCourse = useLoaded(() => readCourse(courseId, currentLocale()), [courseId]);
  // What comes after this test in the course, for Next after the result.
  const next = loadedCourse.status === "done" && loadedCourse.value ? neighbours(coursePath(loadedCourse.value), "test", sectionId, testId).next : undefined;

  const isShown = loaded.status === "done" && loaded.value !== null;
  const goOn = () => (next ? router.replace(stepRoute(courseId, next)) : router.back());

  useEffect(() => {
    if (isShown) progress.recordOpened(courseId);
  }, [courseId, isShown, testId]);

  if (loaded.status === "done" && loaded.value) {
    // Keyed so another test opened in its place starts afresh.
    return (
      <TestPlayer
        data={loaded.value}
        isLessonTest={testId.startsWith("test-")}
        key={`${sectionId}/${testId}`}
        next={next}
        onFinished={(result) => progress.recordTestResult(courseId, testId, result)}
        onNext={goOn}
        onSkip={() => {
          progress.recordStepDone(courseId, testId);
          goOn();
        }}
      />
    );
  }

  return (
    <Screen
      header={
        <ScreenHeader>
          <ScreenHeaderLeave label={t("mobile.test.close")} onPress={() => router.back()} to="close" />
        </ScreenHeader>
      }
    >
      {loaded.status === "loading" && <Spinner />}
      {loaded.status === "failed" && <Alert variant="destructive">{t("mobile.test.loadFailed", { message: loaded.error.message })}</Alert>}
      {loaded.status === "done" && (
        <EmptyState>
          <EmptyStateTitle>{t("mobile.test.notFound")}</EmptyStateTitle>
        </EmptyState>
      )}
    </Screen>
  );
}
