import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { ChannelAvatar } from "@/components/channel-avatar";
import { AvatarButton, AvatarButtonRow } from "@/components/ui/avatar-button";
import { Text } from "@/components/ui/text";
import type { FollowedChannel } from "@/lib/channels";
import { space } from "@/theme/theme";

// The channels someone follows, on Learn, with a dot on one that has
// something new.
export function ChannelRow({ channels }: { channels: FollowedChannel[] }) {
  const { t } = useTranslation();
  if (channels.length === 0) return null;
  return (
    <View style={{ gap: space[1.5] }}>
      <Text variant="caption" weight="semibold">
        {t("mobile.channels.channels")}
      </Text>
      <AvatarButtonRow>
        {channels.map((channel) => {
          const name = channel.title || t("mobile.channels.untitled");
          return (
            <AvatarButton
              accessibilityLabel={channel.hasNew ? t("mobile.channels.withNew", { channel: name }) : name}
              isNew={channel.hasNew}
              key={channel.id}
              name={name}
              onPress={() => router.push(`/channel/${channel.id}`)}
            >
              <ChannelAvatar channel={channel} size="lg" />
            </AvatarButton>
          );
        })}
      </AvatarButtonRow>
    </View>
  );
}
