import { router } from "expo-router";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { ChannelAvatar } from "@/components/channel-avatar";
import { Icon } from "@/components/ui/icon";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/ui/item";
import { Text } from "@/components/ui/text";
import { type CourseChannel, readCourseChannel } from "@/lib/channels";
import { currentLocale } from "@/lib/i18n";
import { useOnShow } from "@/lib/use-on-show";

// The channel a course names, on the course's page, as on the desktop: a link
// once it's followed and lists the course (that's what makes it true), its
// name alone when it doesn't, or a way to find it, where it can be followed.
export function CourseChannelLink({ courseId }: { courseId: string }) {
  const { t } = useTranslation();
  const [channel, setChannel] = useState<CourseChannel | null>(null);
  useOnShow((isCurrent) => {
    readCourseChannel(courseId, currentLocale()).then(
      (found) => isCurrent() && setChannel(found),
      () => {},
    );
  });
  if (!channel) return null;

  const title = channel.id === null ? null : channel.title || t("mobile.channels.untitled");
  if (channel.id !== null && !channel.listsIt) return <Text variant="caption">{t("mobile.channels.doesNotList", { channel: title })}</Text>;
  return (
    <ItemGroup>
      <Item onPress={() => router.push(channel.id === null ? `/import/${channel.code}` : `/channel/${channel.id}`)}>
        {channel.id !== null && <ChannelAvatar channel={channel} />}
        <ItemContent>
          <ItemTitle>{title ?? t("mobile.channels.open")}</ItemTitle>
          {title !== null && <ItemDescription>{t("mobile.channels.channel")}</ItemDescription>}
        </ItemContent>
        <ItemActions>
          <Icon as={ChevronRight} tone="muted" />
        </ItemActions>
      </Item>
    </ItemGroup>
  );
}
