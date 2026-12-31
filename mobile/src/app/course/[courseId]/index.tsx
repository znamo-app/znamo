import type { CourseProgress } from "@znamo/course/course-progress";
import { router, useLocalSearchParams } from "expo-router";
import Check from "lucide-react-native/icons/check";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { CourseChannelLink } from "@/components/course-channel-link";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, EmptyStateTitle } from "@/components/ui/empty-state";
import { FavoriteToggle } from "@/components/ui/favorite";
import { Icon } from "@/components/ui/icon";
import { Item, ItemActions, ItemContent, ItemGroup, ItemTitle } from "@/components/ui/item";
import { Progress } from "@/components/ui/progress";
import { Screen } from "@/components/ui/screen";
import { Spinner } from "@/components/ui/spinner";
import { ScreenHeader, ScreenHeaderActions, ScreenHeaderLeave } from "@/components/ui/screen-header";
import { Text } from "@/components/ui/text";
import { coursePath, nextStep, type PathStep, stepRoute, stepTitle } from "@/lib/course-path";
import { readCourse } from "@/lib/courses";
import { currentLocale } from "@/lib/i18n";
import { progress } from "@/lib/progress";
import { useLoaded } from "@/lib/use-loaded";
import { useOnShow } from "@/lib/use-on-show";
import { space } from "@/theme/theme";

// A course: its title and description, then its sections with their
// lessons (each followed by its test, if it has one) and its own tests.
// (The Update banner comes with following a course's versions.)
export default function CourseScreen() {
  const { t } = useTranslation();
  const { courseId } = useLocalSearchParams<{ courseId: string }>();
  const loaded = useLoaded(() => readCourse(courseId, currentLocale()), [courseId]);
  // Read again on coming back from a lesson or test.
  const [done, setDone] = useState<CourseProgress | undefined>(undefined);
  useOnShow(() => setDone(progress.read().courses[courseId]));

  function toggleFavorite() {
    progress.setFavorite(courseId, !done?.favorite);
    setDone(progress.read().courses[courseId]);
  }

  const header = (
    <ScreenHeader>
      <ScreenHeaderLeave label={t("mobile.course.back")} onPress={() => router.back()} to="back" />
      {loaded.status === "done" && loaded.value && (
        <ScreenHeaderActions>
          <FavoriteToggle
            favorite={done?.favorite === true}
            label={t(done?.favorite ? "mobile.learn.removeFavorite" : "mobile.learn.addFavorite")}
            onPress={toggleFavorite}
          />
        </ScreenHeaderActions>
      )}
    </ScreenHeader>
  );

  if (loaded.status !== "done" || !loaded.value) {
    return (
      <Screen header={header}>
        {loaded.status === "loading" && <Spinner />}
        {loaded.status === "failed" && <Alert variant="destructive">{t("mobile.course.loadFailed", { message: loaded.error.message })}</Alert>}
        {loaded.status === "done" && (
          <EmptyState>
            <EmptyStateTitle>{t("mobile.course.notFound")}</EmptyStateTitle>
          </EmptyState>
        )}
      </Screen>
    );
  }

  const course = loaded.value;

  const path = coursePath(course);
  const isDone = ({ id }: PathStep) => Boolean(done?.steps[id]?.doneAt);
  const lessons = path.filter(({ kind }) => kind === "lesson");
  const counted = lessons.length > 0 ? lessons : path;
  // The first not done; once all are, the course can be gone through again.
  const next = nextStep(path, done);
  const target = next ?? path[0];
  const targetLabel = !next ? "mobile.course.again" : done?.startedAt ? "mobile.course.continue" : "mobile.course.start";

  return (
    <Screen
      footer={
        target && (
          <Button onPress={() => router.push(stepRoute(course.id, target))} size="lg" style={{ flex: 1 }}>
            {t(targetLabel, { step: stepTitle(t, target) })}
          </Button>
        )
      }
      header={header}
    >
      <View style={{ gap: space[1.5] }}>
        <Text variant="title">{course.title}</Text>
        {course.description !== "" && <Text tone="muted">{course.description}</Text>}
      </View>
      <CourseChannelLink courseId={course.id} />
      {done?.startedAt && path.length > 0 && (
        <View style={{ gap: space[2] }}>
          <Progress accessibilityLabel={t("mobile.course.progress")} value={(path.filter(isDone).length / path.length) * 100} />
          <Text variant="caption">
            {t(lessons.length > 0 ? "mobile.learn.lessonsDone" : "mobile.learn.testsDone", { done: counted.filter(isDone).length, total: counted.length })}
          </Text>
        </View>
      )}
      {course.sections.map((section) => (
        <View key={section.id} style={{ gap: space[2] }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Text variant="heading">{section.title}</Text>
            <Text variant="caption">{t("mobile.course.lessons", { count: section.lessons.length })}</Text>
          </View>
          {(section.lessons.length > 0 || section.tests.length > 0) && (
            <ItemGroup>
              {path
                .filter(({ sectionId }) => sectionId === section.id)
                .map((step) => (
                  <StepItem
                    isDone={isDone(step)}
                    isTest={step.kind === "test"}
                    key={step.id}
                    onPress={() => router.push(stepRoute(course.id, step))}
                    title={stepTitle(t, step)}
                  />
                ))}
            </ItemGroup>
          )}
        </View>
      ))}
    </Screen>
  );
}

// A lesson or a test in a section's list, with a tick once it's done.
function StepItem({ title, isDone, isTest, onPress }: { title: string; isDone: boolean; isTest: boolean; onPress: () => void }) {
  const { t } = useTranslation();
  return (
    <Item onPress={onPress}>
      <ItemContent>
        <ItemTitle>{title}</ItemTitle>
      </ItemContent>
      <ItemActions>
        {isTest && <Badge variant="secondary">{t("mobile.course.testBadge")}</Badge>}
        {isDone ? (
          <View accessibilityLabel={t("mobile.course.done")} accessible>
            <Icon as={Check} tone="success" />
          </View>
        ) : (
          <Icon as={ChevronRight} tone="muted" />
        )}
      </ItemActions>
    </Item>
  );
}
