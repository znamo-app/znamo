import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { CourseLoadingCard } from "@/components/course-loading-card";
import { ContinueCard } from "@/components/home/continue-card";
import { FirstCourse } from "@/components/home/first-course";
import { HomeChannels } from "@/components/home/home-channels";
import { type HomeFilter, HomeFilters } from "@/components/home/home-filters";
import { HomeItems, HomePendingImports } from "@/components/home/home-items";
import { HomeSearchField } from "@/components/home/home-search-field";
import { CardDescription, CardTitle } from "@/components/ui/card";
import { SectionLabel } from "@/components/ui/section-label";
import type { CourseListView } from "@/lib/course-list-view";
import { parseCourseSearchQuery } from "@/lib/course-search-query";
import { usePendingImports } from "@/lib/sharing-queries";
import { useHomeList } from "@/lib/use-home-list";
import { searchLearnList } from "@znamo/course/learn-list";

// From this many courses and programs, the list has filters, as on the phone.
const LONG_LIST = 10;

// Everything a student learns from, on one page (SLJ-283): the course to go on
// with, the channels they follow, then their courses and programs together. A
// course in a program is only inside it, until it's searched for. While
// searching, only what was found is shown.
export function Home({
  actions,
  onFindCode,
  view,
}: {
  // After the search, at the page's top right.
  actions: ReactNode;
  onFindCode: (code: string) => void;
  view: CourseListView;
}) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<HomeFilter>("all");
  const { isLoading, list, next, toItems } = useHomeList();
  const pendingImports = usePendingImports();
  const isEmpty = list.entries.length === 0;
  const isLong = list.entries.length >= LONG_LIST;
  const isSearching = query.trim() !== "";

  // `:favorites` in the search keeps only what's starred.
  const { favoritesOnly, text } = parseCourseSearchQuery(query);
  const found = searchLearnList(list, text, isLong ? filter : "all").filter(({ favorite }) => !favoritesOnly || favorite);

  if (isLoading) return <CourseLoadingCard message={t("courseSearch.loading")} />;

  const downloading = pendingImports.length > 0 && (
    <section className="flex flex-col gap-2.5" data-testid="home-downloading">
      <SectionLabel>{t("home.downloading")}</SectionLabel>
      <HomePendingImports pendingImports={pendingImports} view={view} />
    </section>
  );

  if (isEmpty && pendingImports.length === 0) {
    return (
      <>
        <FirstCourse onFind={onFindCode} />
        <HomeChannels query="" />
      </>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <CardTitle render={<h1 />} size="lg">
          {t("sidebar.home")}
        </CardTitle>
        <div className="flex min-w-0 items-center gap-2">
          <HomeSearchField onChange={setQuery} value={query} />
          {actions}
        </div>
      </div>
      {!isSearching && next && <ContinueCard entry={next} />}
      <HomeChannels query={favoritesOnly ? "" : text} />
      {downloading}
      {!isEmpty && (
        <section className="flex flex-col gap-2.5" data-testid="home-courses">
          <div className="flex min-h-8 flex-wrap items-center justify-between gap-2">
            <SectionLabel>{t("home.myCourses")}</SectionLabel>
            {isLong && <HomeFilters filter={filter} onChange={setFilter} />}
          </div>
          {found.length > 0 ? (
            <HomeItems items={toItems(found)} view={view} />
          ) : (
            <CardDescription data-testid="home-nothing-found">{t("home.nothingFound")}</CardDescription>
          )}
        </section>
      )}
    </div>
  );
}
