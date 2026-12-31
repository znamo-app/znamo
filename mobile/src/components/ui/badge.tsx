import type { ReactNode } from "react";
import { View } from "react-native";

import { tint, withAlpha } from "@/lib/color";
import { createVariants, type VariantProps } from "@/theme/create-variants";
import { fontWeight, radius, space } from "@/theme/theme";

import { TextStyleProvider, withText } from "./text";

// The desktop's Badge: a short status on a row or card ("Update",
// "Finished"). Same variant names; the tinted ones are a tenth of their
// colour, with a third of it for the border. `notice`: something new.
const useBadge = createVariants(({ colors }) => {
  const tinted = (color: string) => ({ backgroundColor: tint(color, colors.card), borderColor: withAlpha(color, 0.3) });
  return {
    base: {
      alignSelf: "flex-start",
      flexDirection: "row",
      alignItems: "center",
      gap: space[1],
      height: 22,
      paddingHorizontal: space[2],
      borderWidth: 1,
      borderColor: "transparent",
      borderRadius: radius.full,
    },
    variants: {
      variant: {
        default: { backgroundColor: colors.primary },
        secondary: { backgroundColor: colors.sidebarAccent },
        outline: { borderColor: colors.border },
        destructive: tinted(colors.destructive),
        success: tinted(colors.success),
        warning: tinted(colors.warning),
        info: tinted(colors.info),
        notice: { backgroundColor: colors.notice },
      },
    },
    defaultVariants: { variant: "default" },
  };
});

const useLabel = createVariants(({ colors }) => ({
  base: { fontSize: 12, lineHeight: 16, fontWeight: fontWeight.medium },
  variants: {
    variant: {
      default: { color: colors.primaryForeground },
      secondary: { color: colors.secondaryForeground },
      outline: { color: colors.foreground },
      destructive: { color: colors.destructive },
      success: { color: colors.success },
      warning: { color: colors.warning },
      info: { color: colors.info },
      notice: { color: colors.noticeForeground, fontWeight: fontWeight.bold },
    },
  },
  defaultVariants: { variant: "default" },
}));

export type BadgeVariant = NonNullable<VariantProps<typeof useBadge>["variant"]>;
export type BadgeProps = { variant?: BadgeVariant; children: ReactNode };

export function Badge({ variant, children }: BadgeProps) {
  return (
    <View style={useBadge({ variant })}>
      <TextStyleProvider value={useLabel({ variant })}>{withText(children)}</TextStyleProvider>
    </View>
  );
}
