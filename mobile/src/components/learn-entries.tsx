import type { LearnEntry } from "@znamo/course/learn-list";
import { router } from "expo-router";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { CardButton, CardTitle } from "@/components/ui/card";
import { Cover } from "@/components/ui/cover";
import { FavoriteMark } from "@/components/ui/favorite";
import { Icon } from "@/components/ui/icon";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/ui/item";
import { Progress } from "@/components/ui/progress";
import { Text } from "@/components/ui/text";
import { TileGrid } from "@/components/ui/tile-grid";
import { entryStatusText } from "@/lib/entry-text";
import { space, useIsTablet } from "@/theme/theme";

const openEntry = ({ id, kind }: LearnEntry) => router.push(kind === "program" ? `/program/${id}` : `/course/${id}`);

// The courses and programs on Learn: rows on a phone, cards with their
// progress on a tablet.
export function LearnEntries({ entries, logos }: { entries: LearnEntry[]; logos: Record<string, string> }) {
  const { t } = useTranslation();
  const titleOf = (entry: LearnEntry) => entry.title || t("mobile.import.untitled");
  const cover = (entry: LearnEntry) => <Cover kind={entry.kind} pictureUri={entry.kind === "program" ? logos[entry.id] : undefined} />;
  const star = (entry: LearnEntry) => entry.favorite && <FavoriteMark label={t("mobile.learn.favorite")} />;

  if (useIsTablet()) {
    return (
      <TileGrid>
        {entries.map((entry) => (
          <CardButton key={`${entry.kind}/${entry.id}`} onPress={() => openEntry(entry)} style={{ flexGrow: 1, justifyContent: "space-between" }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: space[3], minHeight: 52 }}>
              {cover(entry)}
              <View style={{ flex: 1, minWidth: 0, gap: space[0.5] }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: space[1.5] }}>
                  <CardTitle numberOfLines={2} style={{ flexShrink: 1 }}>
                    {titleOf(entry)}
                  </CardTitle>
                  {star(entry)}
                </View>
                <Text variant="caption">{entryStatusText(t, entry)}</Text>
              </View>
            </View>
            <Progress value={entry.percent} />
          </CardButton>
        ))}
      </TileGrid>
    );
  }

  return (
    <ItemGroup>
      {entries.map((entry) => (
        <Item key={`${entry.kind}/${entry.id}`} onPress={() => openEntry(entry)}>
          {cover(entry)}
          <ItemContent>
            <View style={{ flexDirection: "row", alignItems: "center", gap: space[1.5] }}>
              <ItemTitle style={{ flexShrink: 1 }}>{titleOf(entry)}</ItemTitle>
              {star(entry)}
            </View>
            <ItemDescription numberOfLines={2}>{entryStatusText(t, entry)}</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Icon as={ChevronRight} tone="muted" />
          </ItemActions>
        </Item>
      ))}
    </ItemGroup>
  );
}
