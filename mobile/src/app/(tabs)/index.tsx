import { useTranslation } from "react-i18next";
import { router } from "expo-router";
import BookOpen from "lucide-react-native/icons/book-open";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import QrCode from "lucide-react-native/icons/qr-code";
import { useState } from "react";
import { View } from "react-native";

import { ImportButton } from "@/components/import-button";
import { ProfileAvatar } from "@/components/profile-avatar";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { EmptyState, EmptyStateActions, EmptyStateDescription, EmptyStateTitle } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item";
import { Logo } from "@/components/ui/logo";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader, ScreenHeaderActions, ScreenHeaderTitle } from "@/components/ui/screen-header";
import { Text } from "@/components/ui/text";
import { type CourseSummary, listCourses } from "@/lib/courses";
import { currentLocale } from "@/lib/i18n";
import { useProfile } from "@/lib/profile";
import { useOnShow } from "@/lib/use-on-show";
import { space } from "@/theme/theme";

// Learn: the courses on this phone. (The Continue card and the Downloading
// group come with progress and background imports.)
export default function LearnScreen() {
  const { t } = useTranslation();
  const profile = useProfile();
  const [courses, setCourses] = useState<CourseSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Read again each time the tab shows, so a course imported meanwhile is there.
  useOnShow((isCurrent) => {
    listCourses(currentLocale()).then(
      (found) => isCurrent() && (setCourses(found), setError(null)),
      (failure: unknown) => isCurrent() && setError((failure as Error).message),
    );
  });

  return (
    <Screen
      inTabs
      header={
        <ScreenHeader variant="tab">
          <ScreenHeaderTitle>{t("mobile.tabs.learn")}</ScreenHeaderTitle>
          <ScreenHeaderActions>
            {__DEV__ && (
              <Button onPress={() => router.push("/ui-kit")} size="sm" variant="ghost">
                {t("mobile.learn.uiKit")}
              </Button>
            )}
            <ImportButton />
            {profile && <ProfileAvatar profile={profile} />}
          </ScreenHeaderActions>
        </ScreenHeader>
      }
    >
      {error && <Alert variant="destructive">{t("mobile.learn.loadFailed", { message: error })}</Alert>}
      {courses === null ? null : courses.length === 0 ? (
        <EmptyState>
          <Logo />
          <EmptyStateTitle>{t("mobile.learn.emptyTitle")}</EmptyStateTitle>
          <EmptyStateDescription>{t(profile?.role === "teacher" ? "mobile.learn.emptyTeacher" : "mobile.learn.emptyDescription")}</EmptyStateDescription>
          <EmptyStateActions>
            <Button onPress={() => router.push("/import")} size="lg">
              <Icon as={QrCode} />
              <Text>{t("mobile.learn.scan")}</Text>
            </Button>
            <Button onPress={() => router.push("/import?paste=1")} size="lg" variant="secondary">
              {t("mobile.learn.paste")}
            </Button>
          </EmptyStateActions>
        </EmptyState>
      ) : (
        <View style={{ gap: space[2] }}>
          <Text tone="muted" variant="caption" weight="semibold">
            {t("mobile.learn.myCourses")}
          </Text>
          <ItemGroup>
            {courses.map((course) => (
              <Item key={course.id} onPress={() => router.push(`/course/${course.id}`)}>
                <ItemMedia>
                  <Icon as={BookOpen} />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{course.title}</ItemTitle>
                  {course.description !== "" && <ItemDescription>{course.description}</ItemDescription>}
                </ItemContent>
                <ItemActions>
                  <Icon as={ChevronRight} tone="muted" />
                </ItemActions>
              </Item>
            ))}
          </ItemGroup>
        </View>
      )}
    </Screen>
  );
}
