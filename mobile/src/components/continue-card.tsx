import type { LearnCourseEntry } from "@znamo/course/learn-list";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Text } from "@/components/ui/text";
import { type PathStep, stepRoute, stepTitle } from "@/lib/course-path";
import { courseStatusText } from "@/lib/entry-text";
import { space, useIsTablet } from "@/theme/theme";

// The course to go on with, with a button straight to its next lesson or test,
// or one to start, when none is in progress.
export function ContinueCard({ course, step }: { course: LearnCourseEntry; step: PathStep }) {
  const { t } = useTranslation();
  const isTablet = useIsTablet();
  const isNew = course.status === "not-started";
  const words = (
    <View style={{ gap: space[1], flexShrink: 1 }}>
      <Text variant="caption" weight="semibold">
        {t(isNew ? "mobile.learn.startCourse" : "mobile.learn.continue")}
      </Text>
      <CardTitle>{course.title}</CardTitle>
      {isTablet && <Text variant="caption">{courseStatusText(t, course)}</Text>}
    </View>
  );
  // Under it: the course's page, so Back from the lesson leads there.
  const open = () => {
    router.push(`/course/${course.id}`);
    router.push(stepRoute(course.id, step));
  };
  const button = (
    <Button onPress={open} size="lg" style={isTablet && { flexShrink: 1, maxWidth: "50%" }}>
      {t(isNew ? "mobile.course.start" : "mobile.learn.next", { step: stepTitle(t, step) })}
    </Button>
  );
  const bar = <Progress accessibilityLabel={t("mobile.course.progress")} value={course.percent} />;

  if (isTablet) {
    return (
      <Card>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space[4] }}>
          {words}
          {button}
        </View>
        {bar}
      </Card>
    );
  }
  return (
    <Card>
      {words}
      {bar}
      {button}
    </Card>
  );
}
