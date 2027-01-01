import { type LearnFilter, searchLearnList } from "@znamo/course/learn-list";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { ChannelRow } from "@/components/channel-row";
import { ContinueCard } from "@/components/continue-card";
import { FirstCourse } from "@/components/first-course";
import { ImportButton } from "@/components/import-button";
import { LearnEntries } from "@/components/learn-entries";
import { ProfileMenu } from "@/components/profile-menu";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FilterChip, FilterChips } from "@/components/ui/filter-chips";
import { SearchInput } from "@/components/ui/input";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader, ScreenHeaderActions, ScreenHeaderTitle } from "@/components/ui/screen-header";
import { Text } from "@/components/ui/text";
import { useFollowedChange } from "@/lib/following";
import { currentLocale } from "@/lib/i18n";
import { type Learn, readLearn } from "@/lib/learn";
import { useOnShow } from "@/lib/use-on-show";
import { space } from "@/theme/theme";

// From this many courses and programs, the list can be searched and filtered.
const LONG_LIST = 10;

const FILTERS = {
  all: "mobile.learn.filterAll",
  courses: "mobile.learn.filterCourses",
  programs: "mobile.learn.filterPrograms",
  favorites: "mobile.learn.filterFavorites",
} as const satisfies Partial<Record<LearnFilter, string>>;

type Filter = keyof typeof FILTERS;

// Learn, the app's one main page (SLJ-279): the course to continue
// (or start), then the
// channels they follow, then their courses and programs in one list.
export default function LearnScreen() {
  const { t } = useTranslation();
  const [learn, setLearn] = useState<Learn | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Read again each time it shows: something may have been imported, finished
  // or starred meanwhile.
  const load = (isCurrent = () => true) => {
    readLearn(currentLocale()).then(
      (found) => isCurrent() && (setLearn(found), setError(null)),
      (failure: unknown) => isCurrent() && setError((failure as Error).message),
    );
  };
  useOnShow(load);
  useFollowedChange(load);
  const isEmpty = learn?.list.entries.length === 0;

  return (
    <Screen
      header={
        <ScreenHeader variant="main">
          {/* The app's name, so it isn't translated. */}
          <ScreenHeaderTitle>Znamo</ScreenHeaderTitle>
          <ScreenHeaderActions>
            {learn && !isEmpty && <ImportButton isMain={learn.allFinished} />}
            <ProfileMenu />
          </ScreenHeaderActions>
        </ScreenHeader>
      }
      surface="squared"
    >
      {error && <Alert variant="destructive">{t("mobile.learn.loadFailed", { message: error })}</Alert>}
      {learn && (isEmpty ? (
          <>
            <ChannelRow channels={learn.channels} />
            <FirstCourse />
          </>
        ) : (
          <MyCourses learn={learn} />
        ))}
      {__DEV__ && (
        <Button onPress={() => router.push("/ui-kit")} variant="ghost">
          {t("mobile.learn.uiKit")}
        </Button>
      )}
    </Screen>
  );
}

function MyCourses({ learn: { allFinished, channels, list, logos, next } }: { learn: Learn }) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const isLong = list.entries.length >= LONG_LIST;
  const entries = isLong ? searchLearnList(list, query, filter) : list.entries;

  return (
    <>
      {next && <ContinueCard course={next.course} step={next.step} />}
      {allFinished && (
        <Card>
          <CardHeader>
            <CardTitle>{t("mobile.learn.allFinishedTitle")}</CardTitle>
            <CardDescription>{t("mobile.learn.allFinishedDescription")}</CardDescription>
          </CardHeader>
        </Card>
      )}
      <ChannelRow channels={channels} />
      <View style={{ gap: space[2.5] }}>
        <Text variant="caption" weight="semibold">
          {t("mobile.learn.myCourses")}
        </Text>
        {isLong && (
          <>
            <SearchInput accessibilityLabel={t("mobile.learn.search")} onChangeText={setQuery} placeholder={t("mobile.learn.search")} value={query} />
            <FilterChips>
              {(Object.keys(FILTERS) as Filter[]).map((one) => (
                <FilterChip key={one} onPress={() => setFilter(one)} selected={one === filter}>
                  {t(FILTERS[one])}
                </FilterChip>
              ))}
            </FilterChips>
          </>
        )}
        {entries.length > 0 ? (
          <LearnEntries entries={entries} logos={logos} />
        ) : (
          <Text tone="muted">{t(filter === "favorites" && query.trim() === "" ? "mobile.learn.noFavorites" : "mobile.learn.nothingFound")}</Text>
        )}
      </View>
    </>
  );
}
