import { Pressable, type PressableProps, View, type ViewProps } from "react-native";

import { withAlpha } from "@/lib/color";
import { createVariants, type VariantProps } from "@/theme/create-variants";
import { radius, space, useTheme } from "@/theme/theme";

import { Text, type TextProps } from "./text";

// The desktop's Card: a white panel with a faint ring (`ring-foreground/10`)
// on the frame's paper colour, its parts one under another.
//
//   <Card>
//     <CardHeader><CardTitle>…</CardTitle><CardDescription>…</CardDescription></CardHeader>
//     …
//     <CardFooter><Button style={{ flex: 1 }}>…</Button></CardFooter>
//   </Card>
const useCard = createVariants(({ colors }) => ({
  base: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: withAlpha(colors.foreground, 0.1),
    overflow: "hidden",
  },
  variants: {
    padding: {
      default: { padding: space[4], gap: space[3] },
      sm: { padding: space[3], gap: space[2] },
      // For content that reaches the edges, like a ListGroup's rows.
      none: {},
    },
  },
  defaultVariants: { padding: "default" },
}));

export function Card({ padding, style, ...props }: ViewProps & VariantProps<typeof useCard>) {
  return <View style={[useCard({ padding }), style]} {...props} />;
}

// A card that opens what it's about.
export function CardButton({ padding, style, ...props }: Omit<PressableProps, "style"> & Pick<ViewProps, "style"> & VariantProps<typeof useCard>) {
  const look = useCard({ padding });
  const { colors } = useTheme();
  return <Pressable accessibilityRole="button" style={({ pressed }) => [look, pressed && { backgroundColor: colors.muted }, style]} {...props} />;
}

export function CardHeader({ style, ...props }: ViewProps) {
  return <View style={[{ gap: space[1] }, style]} {...props} />;
}

export function CardTitle(props: Omit<TextProps, "variant">) {
  return <Text variant="heading" {...props} />;
}

export function CardDescription(props: Omit<TextProps, "variant" | "tone">) {
  return <Text tone="muted" {...props} />;
}

// The card's buttons, side by side.
export function CardFooter({ style, ...props }: ViewProps) {
  return <View style={[{ flexDirection: "row", alignItems: "center", gap: space[2.5] }, style]} {...props} />;
}
