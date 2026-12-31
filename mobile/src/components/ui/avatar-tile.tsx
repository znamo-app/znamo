import { Children } from "react";
import { Pressable, type PressableProps, View, type ViewProps } from "react-native";

import { createStyles } from "@/theme/create-styles";
import { fontWeight, radius, space, useIsTablet } from "@/theme/theme";

import { Text, type TextProps, TextStyleProvider } from "./text";

// A person to pick: a big avatar with a name under it. Two to a row on a
// phone, three on a tablet.
//
//   <AvatarTileGrid>
//     <AvatarTile onPress={…}>
//       <Avatar … />
//       <AvatarTileTitle>Ana</AvatarTileTitle>
//       <AvatarTileDescription>Teacher</AvatarTileDescription>
//     </AvatarTile>
//   </AvatarTileGrid>
const useStyles = createStyles(({ colors }) => ({
  grid: { flexDirection: "row", flexWrap: "wrap", alignSelf: "center", rowGap: space[6] },
  tile: { alignItems: "center", paddingVertical: space[2], borderRadius: radius.xl },
  pressed: { backgroundColor: colors.sidebarAccent },
}));

// Wide enough for the longest line under an avatar.
const PHONE = { columns: 2, tile: 156 } as const;
const TABLET = { columns: 3, tile: 184 } as const;

export function AvatarTileGrid({ children, style, ...props }: ViewProps) {
  const { columns, tile } = useIsTablet() ? TABLET : PHONE;
  // As wide as its tiles, so fewer than a row are in the middle.
  const width = tile * Math.min(columns, Children.count(children));
  return (
    <View style={[useStyles().grid, { width, maxWidth: "100%" }, style]} {...props}>
      {children}
    </View>
  );
}

export function AvatarTile(props: Omit<PressableProps, "style">) {
  const styles = useStyles();
  const { tile } = useIsTablet() ? TABLET : PHONE;
  return <Pressable accessibilityRole="button" style={({ pressed }) => [styles.tile, { width: tile }, pressed && styles.pressed]} {...props} />;
}

const TITLE = { fontSize: 17, lineHeight: 24, fontWeight: fontWeight.bold, textAlign: "center" } as const;

export function AvatarTileTitle({ style, ...props }: Omit<TextProps, "variant" | "weight">) {
  return (
    <TextStyleProvider value={TITLE}>
      <Text numberOfLines={1} style={[{ marginTop: space[2] }, style]} {...props} />
    </TextStyleProvider>
  );
}

export function AvatarTileDescription({ style, ...props }: Omit<TextProps, "variant">) {
  return <Text style={[{ textAlign: "center" }, style]} variant="caption" {...props} />;
}
