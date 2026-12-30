import type { ReactNode } from "react";
import { View, type ViewProps } from "react-native";

import { createStyles } from "@/theme/create-styles";
import { radius, space } from "@/theme/theme";

import { Text, type TextProps } from "./text";

// What a list shows when it has nothing yet: a picture, a title, a line saying
// what belongs here, and the action that adds the first one.
//
//   <EmptyState>
//     <EmptyStateMedia><Icon as={Library} size="lg" /></EmptyStateMedia>
//     <EmptyStateTitle>…</EmptyStateTitle>
//     <EmptyStateDescription>…</EmptyStateDescription>
//     <EmptyStateActions><Button>…</Button></EmptyStateActions>
//   </EmptyState>
const useStyles = createStyles(({ colors }) => ({
  root: { alignItems: "center", gap: space[2], paddingVertical: space[8], paddingHorizontal: space[6] },
  media: {
    width: 64,
    height: 64,
    marginBottom: space[2],
    borderRadius: radius.xl,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.accent,
  },
  centered: { textAlign: "center" },
  actions: { marginTop: space[3], alignSelf: "stretch", gap: space[2] },
}));

export function EmptyState({ style, ...props }: ViewProps) {
  const styles = useStyles();
  return <View style={[styles.root, style]} {...props} />;
}

export function EmptyStateMedia({ children }: { children: ReactNode }) {
  return <View style={useStyles().media}>{children}</View>;
}

export function EmptyStateTitle({ style, ...props }: Omit<TextProps, "variant">) {
  return <Text style={[useStyles().centered, style]} variant="heading" {...props} />;
}

export function EmptyStateDescription({ style, ...props }: Omit<TextProps, "variant" | "tone">) {
  return <Text style={[useStyles().centered, style]} tone="muted" {...props} />;
}

export function EmptyStateActions({ style, ...props }: ViewProps) {
  return <View style={[useStyles().actions, style]} {...props} />;
}
