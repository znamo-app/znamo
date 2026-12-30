import { Children, createContext, Fragment, type ReactNode, useContext } from "react";
import { Pressable, View, type ViewProps } from "react-native";

import { withAlpha } from "@/lib/color";
import { createStyles } from "@/theme/create-styles";
import { fontWeight, radius, space } from "@/theme/theme";

import { Text, type TextProps, TextStyleProvider } from "./text";

// Rows in one card with a line between them: a list of courses, a course's
// lessons, settings.
//
//   <ItemGroup>
//     <Item onPress={…}>
//       <ItemMedia><Icon as={BookOpen} /></ItemMedia>
//       <ItemContent>
//         <ItemTitle>…</ItemTitle>
//         <ItemDescription>…</ItemDescription>
//       </ItemContent>
//       <ItemActions><Badge>…</Badge></ItemActions>
//     </Item>
//   </ItemGroup>
const useStyles = createStyles(({ colors }) => ({
  group: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: withAlpha(colors.foreground, 0.1),
    overflow: "hidden",
  },
  separator: { height: 1, backgroundColor: colors.border },
  row: { flexDirection: "row", alignItems: "center", gap: space[3], paddingHorizontal: space[3.5], paddingVertical: space[3], minHeight: 52 },
  pressed: { backgroundColor: colors.muted },
  selected: { backgroundColor: colors.accent },
  media: { width: 36, height: 36, borderRadius: radius.md, alignItems: "center", justifyContent: "center", backgroundColor: colors.accent },
  mediaLarge: { width: 52, height: 52, borderRadius: radius.xl, backgroundColor: colors.brandSage },
  mediaSelected: { backgroundColor: colors.card },
  content: { flex: 1, minWidth: 0, gap: space[0.5] },
  actions: { flexDirection: "row", alignItems: "center", gap: space[2] },
}));

const SelectedContext = createContext(false);

export function ItemGroup({ children, style, ...props }: ViewProps) {
  const styles = useStyles();
  return (
    <View style={[styles.group, style]} {...props}>
      {Children.toArray(children).map((row, index) => (
        <Fragment key={index}>
          {index > 0 && <View style={styles.separator} />}
          {row}
        </Fragment>
      ))}
    </View>
  );
}

export type ItemProps = {
  children: ReactNode;
  // The current one (the lesson you're on).
  selected?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
};

export function Item({ children, selected = false, onPress, accessibilityLabel }: ItemProps) {
  const styles = useStyles();
  const look = [styles.row, selected && styles.selected];
  const content = <SelectedContext value={selected}>{children}</SelectedContext>;
  if (!onPress) return <View style={look}>{content}</View>;
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [look, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

// What the row is, at its start: an icon on a sage tile. `lg`: beside a card's title.
export function ItemMedia({ children, size = "default" }: { children: ReactNode; size?: "default" | "lg" }) {
  const styles = useStyles();
  const selected = useContext(SelectedContext);
  return <View style={[styles.media, size === "lg" && styles.mediaLarge, selected && styles.mediaSelected]}>{children}</View>;
}

export function ItemContent({ style, ...props }: ViewProps) {
  const styles = useStyles();
  return <View style={[styles.content, style]} {...props} />;
}

const TITLE = { fontSize: 15, lineHeight: 20, fontWeight: fontWeight.medium } as const;

export function ItemTitle(props: Omit<TextProps, "variant" | "weight">) {
  return (
    <TextStyleProvider value={TITLE}>
      <Text numberOfLines={2} {...props} />
    </TextStyleProvider>
  );
}

export function ItemDescription(props: Omit<TextProps, "variant">) {
  return <Text numberOfLines={1} variant="caption" {...props} />;
}

// At the row's end: a badge, a count, a small button, a chevron.
export function ItemActions({ style, ...props }: ViewProps) {
  const styles = useStyles();
  return <View style={[styles.actions, style]} {...props} />;
}
