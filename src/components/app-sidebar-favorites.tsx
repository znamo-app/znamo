import { BookOpen, Library } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

import { AppSidebarItem } from "@/components/app-sidebar-item";
import { Avatar, AvatarPicture } from "@/components/ui/avatar";
import { SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu } from "@/components/ui/sidebar";
import {
  useCourseProgressQuery,
  useSetFavoriteMutation,
  useSetProgramFavoriteMutation,
} from "@/lib/course-progress-queries";
import { useCoursesQuery } from "@/lib/course-queries";
import { programAssetUrl, useProgramsQuery } from "@/lib/program-queries";
import { useAppState } from "@/lib/use-app-state";

// A starred course or program (SLJ-32) in the sidebar.
type FavoriteItem = {
  favoritedAt: string;
  href: string;
  id: string;
  // A program's logo if it has one, else an icon.
  picture: ReactNode;
  title: string;
  unfavorite: () => void;
};

// The sidebar's Favorites (SLJ-50): everything the student starred, in the
// order they starred it (newest last), each opening its page. Not shown at
// all until something is starred. Starred channels are under Channels.
export function AppSidebarFavorites() {
  const { t } = useTranslation();
  const location = useLocation();
  const { locale } = useAppState();
  const { data: progress } = useCourseProgressQuery();
  const { data: courses = [] } = useCoursesQuery(locale);
  const { data: programs = [] } = useProgramsQuery(locale);
  const setFavorite = useSetFavoriteMutation();
  const setProgramFavorite = useSetProgramFavoriteMutation();

  const items: FavoriteItem[] = [
    ...courses
      .filter((course) => progress?.courses[course.id]?.favorite === true)
      .map((course) => ({
        favoritedAt: progress?.courses[course.id]?.favoritedAt ?? "",
        href: `/courses/${course.id}`,
        id: course.id,
        picture: <BookOpen aria-hidden="true" className="h-4 w-4 shrink-0" />,
        title: course.title,
        unfavorite: () => setFavorite.mutate({ courseId: course.id, favorite: false }),
      })),
    ...programs
      .filter((program) => program.kind !== "channel" && progress?.programs?.[program.id]?.favorite === true)
      .map((program) => ({
        favoritedAt: progress?.programs?.[program.id]?.favoritedAt ?? "",
        href: `/programs/${program.id}`,
        id: program.id,
        picture: program.logo ? (
          <Avatar shape="square" size="xs">
            <AvatarPicture src={programAssetUrl(program.id, program.logo)} />
          </Avatar>
        ) : (
          <Library aria-hidden="true" className="h-4 w-4 shrink-0" />
        ),
        title: program.title || t("programs.untitled"),
        unfavorite: () => setProgramFavorite.mutate({ favorite: false, programId: program.id }),
      })),
  ].sort((left, right) => left.favoritedAt.localeCompare(right.favoritedAt));

  if (items.length === 0) {
    return null;
  }

  return (
    <SidebarGroup data-testid="sidebar-favorites">
      <SidebarGroupLabel className="px-2 text-muted-foreground">{t("sidebar.favorites")}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (
            <AppSidebarItem
              href={item.href}
              // Highlighted on its page and while playing it.
              isActive={location.pathname === item.href || location.pathname.startsWith(`${item.href}/`)}
              key={item.id}
              onUnfavorite={item.unfavorite}
              title={item.title}
            >
              {item.picture}
              <span>{item.title}</span>
            </AppSidebarItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
