import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

import { AppSidebarItem } from "@/components/app-sidebar-item";
import { ChannelAvatar } from "@/components/channels/channel-avatar";
import { IndicatorDot } from "@/components/ui/indicator-dot";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useCourseProgressQuery } from "@/lib/course-progress-queries";
import { useProgramsQuery } from "@/lib/program-queries";
import { followedChannels, SIDEBAR_CHANNELS } from "@/lib/sidebar-channels";
import { useAppState } from "@/lib/use-app-state";

// The sidebar's Channels (SLJ-283): the ones the student follows, with a dot
// on those that have something new. Not shown until one is followed.
export function AppSidebarChannels() {
  const { t } = useTranslation();
  const location = useLocation();
  const { locale } = useAppState();
  const { data: progress } = useCourseProgressQuery();
  const { data: programs = [] } = useProgramsQuery(locale);
  const [showsAll, setShowsAll] = useState(false);
  const channels = followedChannels(programs, (channelId) => progress?.programs?.[channelId]?.favorite === true);

  if (channels.length === 0) return null;

  return (
    <SidebarGroup data-testid="sidebar-channels">
      <SidebarGroupLabel className="px-2 text-muted-foreground">{t("sidebar.channels")}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {(showsAll ? channels : channels.slice(0, SIDEBAR_CHANNELS)).map((channel) => {
            const name = channel.title || t("channels.untitled");
            const hasNews = channel.newCourseCount > 0;
            return (
              <AppSidebarItem
                badge={
                  hasNews && (
                    <SidebarMenuBadge>
                      <IndicatorDot tone="notice" />
                    </SidebarMenuBadge>
                  )
                }
                href={`/channels/${channel.id}`}
                isActive={location.pathname === `/channels/${channel.id}`}
                key={channel.id}
                label={hasNews ? t("sidebar.channelWithNews", { name }) : undefined}
                title={name}
              >
                <ChannelAvatar channel={{ ...channel, title: name }} size="xs" />
                <span>{name}</span>
              </AppSidebarItem>
            );
          })}
          {channels.length > SIDEBAR_CHANNELS && (
            <SidebarMenuItem>
              <SidebarMenuButton aria-expanded={showsAll} onClick={() => setShowsAll(!showsAll)}>
                <span>{showsAll ? t("sidebar.showFewerChannels") : t("sidebar.showAllChannels")}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
