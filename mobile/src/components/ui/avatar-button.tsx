import type { ReactNode } from "react";
import { Pressable, ScrollView, View } from "react-native";

import { createStyles } from "@/theme/create-styles";
import { fontWeight, radius, space, useIsTablet } from "@/theme/theme";

import { Text, TextStyleProvider } from "./text";

// Round pictures with a name under each, side by side, scrolling when there
// are many: the channels on Learn. `isNew` puts a dot on one, so its
// `accessibilityLabel` has to say it too.
//
//   <AvatarButtonRow>
//     <AvatarButton accessibilityLabel="Ana, new" isNew name="Ana" onPress={…}><Avatar size="lg">…</Avatar></AvatarButton>
//   </AvatarButtonRow>
const DOT = 18;

const useStyles = createStyles(({ colors }) => ({
  // Room for the pictures to reach the screen's edges while scrolling.
  bleed: { marginHorizontal: -space[4], flexGrow: 0 },
  row: { paddingHorizontal: space[4], gap: space[1] },
  wide: { gap: space[5] },
  button: { width: 84, alignItems: "center", gap: space[1.5], paddingVertical: space[1], borderRadius: radius.lg },
  pressed: { backgroundColor: colors.sidebarAccent },
  dot: { position: "absolute", top: -1, right: -1, width: DOT, height: DOT, borderRadius: radius.full, borderWidth: 3, borderColor: colors.sidebar, backgroundColor: colors.notice },
}));

export function AvatarButtonRow({ children }: { children: ReactNode }) {
  const styles = useStyles();
  return (
    <ScrollView contentContainerStyle={[styles.row, useIsTablet() && styles.wide]} horizontal showsHorizontalScrollIndicator={false} style={styles.bleed}>
      {children}
    </ScrollView>
  );
}

type AvatarButtonProps = { accessibilityLabel: string; children: ReactNode; isNew?: boolean; name: string; onPress: () => void };

export function AvatarButton({ accessibilityLabel, children, isNew = false, name, onPress }: AvatarButtonProps) {
  const styles = useStyles();
  return (
    <Pressable accessibilityLabel={accessibilityLabel} accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <View>
        {children}
        {isNew && <View style={styles.dot} />}
      </View>
      <TextStyleProvider value={{ fontWeight: isNew ? fontWeight.bold : fontWeight.medium, textAlign: "center" }}>
        <Text numberOfLines={1} variant="caption">
          {name}
        </Text>
      </TextStyleProvider>
    </Pressable>
  );
}
