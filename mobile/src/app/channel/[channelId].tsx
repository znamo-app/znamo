import { channelLook } from "@znamo/brand/channel-look";
import { type ChannelFilter, type ChannelItem, searchChannelItems } from "@znamo/course/channel-contents";
import { router, useLocalSearchParams } from "expo-router";
import ArrowLeft from "lucide-react-native/icons/arrow-left";
import Check from "lucide-react-native/icons/check";
import ChevronDown from "lucide-react-native/icons/chevron-down";
import X from "lucide-react-native/icons/x";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { ChannelAvatar } from "@/components/channel-avatar";
import { ChannelItems } from "@/components/channel-items";
import { Alert } from "@/components/ui/alert";
import { Banner, BannerAvatar, BannerLeave, BannerRow, BannerShapes } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { EmptyState, EmptyStateTitle } from "@/components/ui/empty-state";
import { FilterChip, FilterChips } from "@/components/ui/filter-chips";
import { Icon } from "@/components/ui/icon";
import { SearchInput } from "@/components/ui/input";
import { Menu, MenuButton, MenuContent, MenuItem, MenuItemContent, MenuItemDescription, MenuItemTitle } from "@/components/ui/menu";
import { PictureFill } from "@/components/ui/picture";
import { Screen } from "@/components/ui/screen";
import { Spinner } from "@/components/ui/spinner";
import { Text } from "@/components/ui/text";
import { type Channel, markChannelSeen, readChannel, unfollowChannel } from "@/lib/channels";
import { download, useDownloads } from "@/lib/downloads";
import { useFollowedChange } from "@/lib/following";
import { currentLocale } from "@/lib/i18n";
import { publisherText } from "@/lib/publisher-text";
import { useOnShow } from "@/lib/use-on-show";
import { space, useIsTablet } from "@/theme/theme";

// From this many courses and programs, they can be searched and filtered.
const LONG_LIST = 10;

const FILTERS = {
  all: "mobile.learn.filterAll",
  courses: "mobile.learn.filterCourses",
  programs: "mobile.learn.filterPrograms",
} as const satisfies Record<ChannelFilter, string>;

// A followed channel (SLJ-279): who it is, then its courses and programs.
export default function ChannelScreen() {
  const { t } = useTranslation();
  const { channelId } = useLocalSearchParams<{ channelId: string }>();
  const [channel, setChannel] = useState<Channel | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  // The latest one shown, for `load`, which may be from an earlier render.
  const shown = useRef<Channel | null>(null);
  // What was new when this page showed it, so it stays marked until the page
  // is left, though it now counts as seen.
  const fresh = useRef(new Set<string>());

  function load(isCurrent = () => true) {
    readChannel(channelId, currentLocale(), shown.current)
      .then(async (found) => {
        if (!isCurrent()) return;
        for (const { id, isNew } of found?.items ?? []) if (isNew) fresh.current.add(id);
        shown.current = found && { ...found, items: found.items.map((item) => ({ ...item, isNew: !item.here && fresh.current.has(item.id) })) };
        setChannel(shown.current);
        setError(null);
        if (found?.followed) await markChannelSeen(channelId);
      })
      .catch((failure: unknown) => isCurrent() && setError((failure as Error).message));
  }
  useOnShow(load);
  useFollowedChange(load);

  return (
    <Screen
      banner={
        <Banner>
          {channel && (channel.bannerUri ? <PictureFill uri={channel.bannerUri} /> : <BannerShapes look={channelLook(channel.id)} />)}
          <BannerLeave>
            <Button accessibilityLabel={t("mobile.course.back")} onPress={() => router.back()} shape="circle" size="icon" variant="ghost">
              <Icon as={ArrowLeft} size="lg" />
            </Button>
          </BannerLeave>
        </Banner>
      }
      surface="squared"
    >
      {error && <Alert variant="destructive">{t("mobile.channels.loadFailed", { message: error })}</Alert>}
      {channel === undefined && !error && <Spinner />}
      {channel === null && (
        <EmptyState>
          <EmptyStateTitle>{t("mobile.channels.notFound")}</EmptyStateTitle>
        </EmptyState>
      )}
      {channel && (
        <>
          <ChannelIntro channel={channel} onChange={() => load()} />
          <ChannelContents items={channel.items} logos={channel.logos} onArrived={() => load()} />
        </>
      )}
    </Screen>
  );
}

function ChannelIntro({ channel, onChange }: { channel: Channel; onChange: () => void }) {
  const { t } = useTranslation();
  const isTablet = useIsTablet();
  const state = useDownloads()[channel.code];
  const title = channel.title || t("mobile.channels.untitled");
  const count = (kind: ChannelItem["kind"]) => channel.items.filter((item) => item.kind === kind).length;

  return (
    <>
      <BannerRow>
        <BannerAvatar>
          <ChannelAvatar channel={channel} size={isTablet ? "xl" : "lg"} />
        </BannerAvatar>
        <View style={{ marginLeft: "auto" }}>
          {channel.followed ? (
            <FollowingMenu onStop={() => void unfollowChannel(channel.id).then(onChange)} />
          ) : (
            <Button disabled={state?.status === "running"} onPress={() => void download(channel.code).then(onChange, () => {})}>
              {t("mobile.channels.follow")}
            </Button>
          )}
        </View>
      </BannerRow>
      <View style={{ gap: space[1.5] }}>
        <Text accessibilityRole="header" variant="title">
          {title}
        </Text>
        <Text variant="caption">{t("mobile.channels.counts", { courses: count("course"), programs: count("program") })}</Text>
        {channel.publishers.length > 0 && (
          <Text variant="caption">
            {t("mobile.import.publishedBy", { publisher: channel.publishers.map((publisher) => publisherText(t, publisher)).join(", ") })}
          </Text>
        )}
        {channel.description !== "" && <Text tone="muted">{channel.description}</Text>}
      </View>
      {!channel.followed && state?.status === "failed" && <Alert variant="destructive">{t("mobile.channels.followFailed", { message: state.message })}</Alert>}
    </>
  );
}

// Stopping takes a second tap: following again needs someone online who has it.
function FollowingMenu({ onStop }: { onStop: () => void }) {
  const { t } = useTranslation();
  return (
    <Menu>
      <MenuButton variant="secondary">
        <Icon as={Check} />
        <Text>{t("mobile.channels.following")}</Text>
        <Icon as={ChevronDown} size="sm" />
      </MenuButton>
      <MenuContent closeLabel={t("mobile.profile.closeMenu")}>
        <MenuItem onPress={onStop}>
          <Icon as={X} />
          <MenuItemContent>
            <MenuItemTitle>{t("mobile.channels.unfollow")}</MenuItemTitle>
            <MenuItemDescription>{t("mobile.channels.unfollowHint")}</MenuItemDescription>
          </MenuItemContent>
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}

function ChannelContents({ items, logos, onArrived }: Pick<Channel, "items" | "logos"> & { onArrived: () => void }) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ChannelFilter>("all");
  const isLong = items.length >= LONG_LIST;
  const shown = isLong ? searchChannelItems(items, query, filter) : searchChannelItems(items, "", "all");

  return (
    <View style={{ gap: space[2.5] }}>
      <Text variant="heading">{t("mobile.channels.items")}</Text>
      {isLong && (
        <>
          <SearchInput accessibilityLabel={t("mobile.learn.search")} onChangeText={setQuery} placeholder={t("mobile.learn.search")} value={query} />
          <FilterChips>
            {(Object.keys(FILTERS) as ChannelFilter[]).map((one) => (
              <FilterChip key={one} onPress={() => setFilter(one)} selected={one === filter}>
                {t(FILTERS[one])}
              </FilterChip>
            ))}
          </FilterChips>
        </>
      )}
      {shown.length > 0 ? (
        <ChannelItems items={shown} logos={logos} onArrived={onArrived} />
      ) : (
        <Text tone="muted">{t(items.length === 0 ? "mobile.channels.empty" : "mobile.learn.nothingFound")}</Text>
      )}
    </View>
  );
}
