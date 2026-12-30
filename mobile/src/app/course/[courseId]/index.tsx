import { useTranslation } from "react-i18next";
import { router, useLocalSearchParams } from "expo-router";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import { View } from "react-native";

import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, EmptyStateTitle } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";
import { Item, ItemActions, ItemContent, ItemGroup, ItemTitle } from "@/components/ui/item";
import { Screen } from "@/components/ui/screen";
import { Spinner } from "@/components/ui/spinner";
import { ScreenHeader, ScreenHeaderLeave } from "@/components/ui/screen-header";
import { Text } from "@/components/ui/text";
import { readCourse } from "@/lib/courses";
import { currentLocale } from "@/lib/i18n";
import { useLoaded } from "@/lib/use-loaded";
import { space } from "@/theme/theme";

// A course: its title and description, then its sections with their
// lessons (each followed by its test, if it has one) and its own tests.
// (Progress, the Update banner and the channel line come with
// progress tracking and following.)
export default function CourseScreen() {
  const { t } = useTranslation();
  const { courseId } = useLocalSearchParams<{ courseId: string }>();
  const loaded = useLoaded(() => readCourse(courseId, currentLocale()), [courseId]);
  const header = (
    <ScreenHeader>
      <ScreenHeaderLeave label={t("mobile.course.back")} onPress={() => router.back()} to="back" />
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

  const firstSection = course.sections.find((section) => section.lessons.length > 0);
  const openLesson = (sectionId: string, lessonId: string) => router.push(`/course/${course.id}/${sectionId}/${lessonId}`);
  const openTest = (sectionId: string, testId: string) => router.push(`/course/${course.id}/test/${sectionId}/${testId}`);

  return (
    <Screen
      footer={
        firstSection && (
          <Button onPress={() => openLesson(firstSection.id, firstSection.lessons[0].id)} size="lg" style={{ flex: 1 }}>
            {t("mobile.course.start", { lesson: firstSection.lessons[0].title })}
          </Button>
        )
      }
      header={header}
    >
      <View style={{ gap: space[1.5] }}>
        <Text variant="title">{course.title}</Text>
        {course.description !== "" && <Text tone="muted">{course.description}</Text>}
      </View>
      {course.sections.map((section) => (
        <View key={section.id} style={{ gap: space[2] }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Text variant="heading">{section.title}</Text>
            <Text variant="caption">{t("mobile.course.lessons", { count: section.lessons.length })}</Text>
          </View>
          {(section.lessons.length > 0 || section.tests.length > 0) && (
            <ItemGroup>
              {section.lessons.flatMap((lesson) => [
                <StepItem key={lesson.id} onPress={() => openLesson(section.id, lesson.id)} title={lesson.title} />,
                ...(lesson.testId
                  ? [
                      <StepItem
                        isTest
                        key={lesson.testId}
                        onPress={() => openTest(section.id, lesson.testId!)}
                        title={t("mobile.course.lessonTest", { lesson: lesson.title })}
                      />,
                    ]
                  : []),
              ])}
              {section.tests.map((test) => (
                <StepItem isTest key={test.id} onPress={() => openTest(section.id, test.id)} title={test.title} />
              ))}
            </ItemGroup>
          )}
        </View>
      ))}
    </Screen>
  );
}

// A lesson or a test in a section's list.
function StepItem({ title, isTest = false, onPress }: { title: string; isTest?: boolean; onPress: () => void }) {
  const { t } = useTranslation();
  return (
    <Item onPress={onPress}>
      <ItemContent>
        <ItemTitle>{title}</ItemTitle>
      </ItemContent>
      <ItemActions>
        {isTest && <Badge variant="secondary">{t("mobile.course.testBadge")}</Badge>}
        <Icon as={ChevronRight} tone="muted" />
      </ItemActions>
    </Item>
  );
}
