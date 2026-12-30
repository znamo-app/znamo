import { router, useLocalSearchParams } from "expo-router";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import X from "lucide-react-native/icons/x";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { EmptyState, EmptyStateTitle } from "@/components/ui/empty-state";
import { FavoriteToggle } from "@/components/ui/favorite";
import { Icon } from "@/components/ui/icon";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/ui/item";
import { PictureImage } from "@/components/ui/picture";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader, ScreenHeaderActions, ScreenHeaderLeave } from "@/components/ui/screen-header";
import { Spinner } from "@/components/ui/spinner";
import { Text } from "@/components/ui/text";
import { cancelDownload, download, useDownloads } from "@/lib/downloads";
import { currentLocale } from "@/lib/i18n";
import { type Program, type ProgramCourse, readProgram } from "@/lib/programs";
import { progress } from "@/lib/progress";
import { publisherText } from "@/lib/publisher-text";
import { useOnShow } from "@/lib/use-on-show";
import { space } from "@/theme/theme";

// A program: what it's about, then its courses in the order to take them
// (SLJ-273). One that's on the phone opens; any other is got from here, by
// its own code.
export default function ProgramScreen() {
  const { t } = useTranslation();
  const { programId } = useLocalSearchParams<{ programId: string }>();
  const [program, setProgram] = useState<Program | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  function load(isCurrent = () => true) {
    readProgram(programId, currentLocale()).then(
      (found) => isCurrent() && (setProgram(found), setError(null)),
      (failure: unknown) => isCurrent() && setError((failure as Error).message),
    );
  }
  useOnShow(load);

  const [isFavorite, setIsFavorite] = useState(() => progress.read().programs?.[programId]?.favorite === true);
  function toggleFavorite() {
    progress.setProgramFavorite(programId, !isFavorite);
    setIsFavorite(!isFavorite);
  }

  return (
    <Screen
      header={
        <ScreenHeader>
          <ScreenHeaderLeave label={t("mobile.course.back")} onPress={() => router.back()} to="back" />
          {program && (
            <ScreenHeaderActions>
              <FavoriteToggle favorite={isFavorite} label={t(isFavorite ? "mobile.learn.removeFavorite" : "mobile.learn.addFavorite")} onPress={toggleFavorite} />
            </ScreenHeaderActions>
          )}
        </ScreenHeader>
      }
    >
      {error && <Alert variant="destructive">{t("mobile.programs.loadFailed", { message: error })}</Alert>}
      {program === undefined && !error && <Spinner />}
      {program === null && (
        <EmptyState>
          <EmptyStateTitle>{t("mobile.programs.notFound")}</EmptyStateTitle>
        </EmptyState>
      )}
      {program && (
        <>
          <View style={{ gap: space[1.5] }}>
            {program.logoUri && <PictureImage maxHeight={72} uri={program.logoUri} />}
            <Text variant="title">{program.title || t("mobile.import.untitled")}</Text>
            {program.publishers.length > 0 && (
              <Text variant="caption">
                {t("mobile.import.publishedBy", { publisher: program.publishers.map((publisher) => publisherText(t, publisher)).join(", ") })}
              </Text>
            )}
            {program.description !== "" && <Text tone="muted">{program.description}</Text>}
          </View>
          <View style={{ gap: space[2] }}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <Text variant="heading">{t("mobile.programs.courses")}</Text>
              <Text variant="caption">
                {t("mobile.programs.here", { here: program.courses.filter(({ here }) => here).length, total: program.courses.length })}
              </Text>
            </View>
            {program.courses.length === 0 ? (
              <Text tone="muted">{t("mobile.programs.noCourses")}</Text>
            ) : (
              <ItemGroup>
                {program.courses.map((course, index) => (
                  <CourseItem course={course} key={course.id} number={index + 1} onArrived={load} />
                ))}
              </ItemGroup>
            )}
          </View>
        </>
      )}
    </Screen>
  );
}

function CourseItem({ course, number, onArrived }: { course: ProgramCourse; number: number; onArrived: () => void }) {
  const { t } = useTranslation();
  const { code } = course;
  const state = useDownloads()[code ?? ""];
  const title = course.title || t("mobile.import.untitled");

  function get() {
    if (!code) return;
    // A failure shows in the row, from useDownloads.
    download(code).then((imported) => imported && onArrived(), () => {});
  }

  const status = course.here
    ? course.publisher && publisherText(t, course.publisher)
    : !code
      ? t("mobile.programs.notPublished")
      : state?.status === "running"
        ? t("mobile.programs.getting")
        : state?.status === "failed"
          ? t("mobile.programs.getFailed", { message: state.message })
          : course.publisher && publisherText(t, course.publisher);

  return (
    <Item onPress={course.here ? () => router.push(`/course/${course.id}`) : undefined}>
      <Text style={{ minWidth: space[5] }} tone="muted" weight="semibold">
        {number}
      </Text>
      <ItemContent>
        <ItemTitle>{title}</ItemTitle>
        {status ? (
          <ItemDescription numberOfLines={2} tone={!course.here && state?.status === "failed" ? "destructive" : "muted"}>
            {status}
          </ItemDescription>
        ) : null}
      </ItemContent>
      <ItemActions>
        {course.here ? (
          <Icon as={ChevronRight} tone="muted" />
        ) : code && state?.status === "running" ? (
          <>
            <Spinner />
            <Button accessibilityLabel={t("mobile.programs.cancelGet", { course: title })} onPress={() => cancelDownload(code)} shape="circle" size="icon" variant="ghost">
              <Icon as={X} />
            </Button>
          </>
        ) : code ? (
          <Button accessibilityLabel={t("mobile.programs.getCourse", { course: title })} onPress={get} variant="secondary">
            {t("mobile.programs.get")}
          </Button>
        ) : null}
      </ItemActions>
    </Item>
  );
}
