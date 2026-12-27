import type { ReactNode } from "react";
import { Pressable, type PressableProps, View, type ViewProps } from "react-native";

import { createVariants, type VariantProps } from "@/theme/create-variants";
import { createStyles } from "@/theme/create-styles";
import { radius, space, useTheme } from "@/theme/theme";

import { Text, type TextProps, TextStyleProvider } from "./text";

// The desktop's ActionCard: a whole card that is one button, for a choice
// that takes you on. For picking one of several and confirming, ChoiceCard.
//
//   <ActionCard onPress={…}>
//     <ActionCardIcon color="sage"><Icon as={GraduationCap} size="lg" /></ActionCardIcon>
//     <ActionCardContent>
//       <ActionCardTitle>…</ActionCardTitle>
//       <ActionCardDescription>…</ActionCardDescription>
//     </ActionCardContent>
//   </ActionCard>
const useStyles = createStyles(({ colors }) => ({
  root: {
    flexDirection: "row",
    alignItems: "center",
    gap: space[3.5],
    padding: space[3.5],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.card,
  },
  pressed: { backgroundColor: colors.muted },
  content: { flex: 1, minWidth: 0, gap: space[0.5] },
}));

const useIcon = createVariants(({ colors }) => ({
  base: { width: 48, height: 48, alignItems: "center", justifyContent: "center", borderRadius: radius.xl },
  variants: {
    color: {
      sage: { backgroundColor: colors.brandSage },
      apricot: { backgroundColor: colors.brandApricot },
      cornflower: { backgroundColor: colors.brandCornflower },
    },
  },
  defaultVariants: { color: "sage" },
}));

export function ActionCard({ style, ...props }: PressableProps) {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      style={(state) => [styles.root, state.pressed && styles.pressed, typeof style === "function" ? style(state) : style]}
      {...props}
    />
  );
}

// An icon on a coloured square; dark green in light and dark mode alike.
export function ActionCardIcon({ children, color }: VariantProps<typeof useIcon> & { children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={useIcon({ color })}>
      <TextStyleProvider value={{ color: colors.brandForest }}>{children}</TextStyleProvider>
    </View>
  );
}

export function ActionCardContent({ style, ...props }: ViewProps) {
  return <View style={[useStyles().content, style]} {...props} />;
}

export function ActionCardTitle(props: Omit<TextProps, "variant">) {
  return <Text accessibilityRole="none" variant="heading" {...props} />;
}

export function ActionCardDescription(props: Omit<TextProps, "variant" | "tone">) {
  return <Text tone="muted" {...props} />;
}
