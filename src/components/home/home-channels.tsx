import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import { ChannelAvatar } from "@/components/channels/channel-avatar";
import { ProgramContextMenu } from "@/components/programs/program-context-menu";
import { AvatarLink, AvatarLinkName, AvatarLinkPicture, AvatarLinkRow } from "@/components/ui/avatar-link";
import { Button } from "@/components/ui/button";
import { OverflowTooltip } from "@/components/ui/overflow-tooltip";
import { SectionLabel } from "@/components/ui/section-label";
import { followedChannels } from "@/lib/sidebar-channels";
import { useCourseProgressQuery } from "@/lib/course-progress-queries";
import { useProgramsQuery } from "@/lib/program-queries";
import { useAppState } from "@/lib/use-app-state";
import { useNewTabLink } from "@/lib/use-new-tab-link";
import type { ProgramSummary } from "@znamo/course/program-package";
import { matchesSearch } from "@znamo/course/learn-list";

// About a row of them; the rest are behind "Show all".
const HOME_CHANNELS = 9;

// The channels the student follows (SLJ-31, SLJ-283), those with something new
// first, in the sidebar's order. A search leaves the ones it finds. Not shown
// when there are none.
export function HomeChannels({ query }: { query: string }) {
  const { t } = useTranslation();
  const { locale } = useAppState();
  const { data: programs = [] } = useProgramsQuery(locale);
  const { data: progress } = useCourseProgressQuery();
  const [showsAll, setShowsAll] = useState(false);
  const channels = followedChannels(programs, (channelId) => progress?.programs?.[channelId]?.favorite === true).filter(
    ({ description, title }) => matchesSearch(query, [title, description]),
  );

  if (channels.length === 0) return null;

  return (
    <section className="flex flex-col gap-1.5" data-testid="home-channels">
      <SectionLabel>{t("sidebar.channels")}</SectionLabel>
      <AvatarLinkRow>
        {(showsAll ? channels : channels.slice(0, HOME_CHANNELS)).map((channel) => (
          <HomeChannel channel={channel} key={channel.id} />
        ))}
      </AvatarLinkRow>
      {channels.length > HOME_CHANNELS && (
        <Button aria-expanded={showsAll} className="self-start" onClick={() => setShowsAll(!showsAll)} size="sm" variant="ghost">
          {showsAll ? t("sidebar.showFewerChannels") : t("sidebar.showAllChannels")}
        </Button>
      )}
    </section>
  );
}

function HomeChannel({ channel }: { channel: ProgramSummary }) {
  const { t } = useTranslation();
  const href = `/channels/${channel.id}`;
  const newTabLink = useNewTabLink(href);
  const name = channel.title || t("channels.untitled");
  const isNew = channel.newCourseCount > 0;

  return (
    <ProgramContextMenu href={href} kind="channel" programId={channel.id}>
      <OverflowTooltip
        content={name}
        render={
          <AvatarLink
            aria-label={isNew ? t("sidebar.channelWithNews", { name }) : undefined}
            data-testid="home-channel"
            render={<Link to={href} {...newTabLink} />}
          />
        }
        side="bottom"
      >
        <AvatarLinkPicture isNew={isNew}>
          <ChannelAvatar channel={{ ...channel, title: name }} size="md" />
        </AvatarLinkPicture>
        <AvatarLinkName isNew={isNew}>{name}</AvatarLinkName>
      </OverflowTooltip>
    </ProgramContextMenu>
  );
}
