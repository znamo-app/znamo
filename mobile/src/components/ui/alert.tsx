import type { ReactNode } from "react";
import { View, type ViewProps } from "react-native";

import { tint, withAlpha } from "@/lib/color";
import { createVariants, type VariantProps } from "@/theme/create-variants";
import { fontWeight, radius, space } from "@/theme/theme";

import { Text, type TextProps, TextStyleProvider, withText } from "./text";

// The desktop's Alert: a message in a tinted box. Words alone are enough;
// with more to it, its parts sit in a row:
//
//   <Alert variant="warning">A newer version is available.</Alert>
//   <Alert variant="success">
//     <Icon as={Check} />
//     <AlertContent><AlertTitle>…</AlertTitle><AlertDescription>…</AlertDescription></AlertContent>
//     <Button size="sm">…</Button>
//   </Alert>
const useAlert = createVariants(({ colors }) => {
  const tinted = (color: string) => ({ backgroundColor: tint(color, colors.card), borderColor: withAlpha(color, 0.3) });
  return {
    base: {
      flexDirection: "row",
      alignItems: "center",
      gap: space[2.5],
      borderWidth: 1,
      borderRadius: radius.lg,
      paddingVertical: space[2.5],
      paddingHorizontal: space[3],
    },
    variants: {
      variant: {
        default: { backgroundColor: colors.card, borderColor: colors.border },
        destructive: { ...tinted(colors.destructive), backgroundColor: colors.card },
        success: tinted(colors.success),
        warning: tinted(colors.warning),
        info: tinted(colors.info),
      },
    },
    defaultVariants: { variant: "default" },
  };
});

const useWords = createVariants(({ colors }) => ({
  base: { fontSize: 14, lineHeight: 20 },
  variants: {
    variant: {
      default: { color: colors.cardForeground },
      destructive: { color: colors.destructive },
      success: { color: colors.success },
      warning: { color: colors.warning },
      info: { color: colors.info },
    },
  },
  defaultVariants: { variant: "default" },
}));

export type AlertProps = VariantProps<typeof useAlert> & { children: ReactNode };

export function Alert({ variant, children }: AlertProps) {
  return (
    <View accessibilityRole="alert" style={useAlert({ variant })}>
      <TextStyleProvider value={useWords({ variant })}>
        {typeof children === "string" ? <AlertContent>{children}</AlertContent> : children}
      </TextStyleProvider>
    </View>
  );
}

// The words, taking the room the icon and button leave.
export function AlertContent({ children, style, ...props }: ViewProps) {
  return (
    <View style={[{ flex: 1, minWidth: 0, gap: space[0.5] }, style]} {...props}>
      {withText(children)}
    </View>
  );
}

export function AlertTitle(props: Omit<TextProps, "variant" | "weight">) {
  return (
    <TextStyleProvider value={TITLE}>
      <Text {...props} />
    </TextStyleProvider>
  );
}

const TITLE = { fontSize: 15, fontWeight: fontWeight.semibold } as const;

export function AlertDescription(props: Omit<TextProps, "variant">) {
  return <Text {...props} />;
}
