import type { ChannelItem } from "@znamo/course/channel-contents";
import { router } from "expo-router";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { downloadText, GetButton } from "@/components/get-button";
import { Badge } from "@/components/ui/badge";
import { Cover } from "@/components/ui/cover";
import { Icon } from "@/components/ui/icon";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/ui/item";
import { TileGrid } from "@/components/ui/tile-grid";
import { useDownloads } from "@/lib/downloads";
import { entryStatusText } from "@/lib/entry-text";
import { space, useIsTablet } from "@/theme/theme";

type ChannelItemsProps = { items: ChannelItem[]; logos: Record<string, string>; onArrived: () => void };

// What's on a channel: one that's on this device opens, any other is got from
// here. Rows in one card on a phone, a card each on a tablet.
export function ChannelItems({ items, logos, onArrived }: ChannelItemsProps) {
  const rows = items.map((item) => <ChannelItemRow item={item} key={`${item.kind}/${item.id}`} logoUri={logos[item.id]} onArrived={onArrived} />);
  if (!useIsTablet()) return <ItemGroup>{rows}</ItemGroup>;
  return (
    <TileGrid>
      {rows.map((row) => (
        <ItemGroup key={row.key} style={{ flexGrow: 1, justifyContent: "center" }}>
          {row}
        </ItemGroup>
      ))}
    </TileGrid>
  );
}

function ChannelItemRow({ item, logoUri, onArrived }: { item: ChannelItem; logoUri?: string; onArrived: () => void }) {
  const { t } = useTranslation();
  const { code, here, id, isNew, kind } = item;
  const state = useDownloads()[code];
  const title = item.title || t("mobile.import.untitled");
  const status = here ? entryStatusText(t, here) : (downloadText(t, state) ?? t(kind === "program" ? "mobile.channels.program" : "mobile.channels.course"));

  return (
    <Item onPress={here ? () => router.push(`/${kind}/${id}`) : undefined}>
      <Cover kind={kind} pictureUri={kind === "program" ? logoUri : undefined} />
      <ItemContent>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
          <ItemTitle style={{ flexShrink: 1 }}>{title}</ItemTitle>
          {isNew && <Badge variant="notice">{t("mobile.channels.new")}</Badge>}
        </View>
        <ItemDescription numberOfLines={2} tone={!here && state?.status === "failed" ? "destructive" : "muted"}>
          {status}
        </ItemDescription>
      </ItemContent>
      <ItemActions>{here ? <Icon as={ChevronRight} tone="muted" /> : <GetButton code={code} onArrived={onArrived} title={title} />}</ItemActions>
    </Item>
  );
}
