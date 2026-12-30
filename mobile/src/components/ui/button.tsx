import type { ReactNode } from "react";
import { Pressable, type PressableProps } from "react-native";

import { tint, withAlpha } from "@/lib/color";
import { createVariants, type VariantProps } from "@/theme/create-variants";
import { control, fontWeight, radius, space } from "@/theme/theme";

import { TextStyleProvider, withText } from "./text";

// The desktop's Button (src/components/ui/button.tsx) at finger size: the same
// variant names, and every size at least 44pt tall except `sm`, which is for
// a button inside a row or card that's tall enough around it.
//
// Which one (SLJ-266):
// - `default`: the screen's most likely next step. One to a screen.
// - `secondary`: any other action.
// - `ghost`: a small or rare one.
// - `destructive`: deleting, and only where it's confirmed.
// None is white with a border: that look is for fields, lists, cards and chips.
//
//   <Button>Save</Button>
//   <Button variant="secondary"><Icon as={QrCode} /><Text>Import</Text></Button>
//   <Button accessibilityLabel="Close" size="icon" variant="ghost"><Icon as={X} /></Button>
const useButton = createVariants(({ colors }) => ({
  base: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space[2] },
  variants: {
    variant: {
      default: { backgroundColor: colors.primary },
      secondary: { backgroundColor: colors.secondary },
      ghost: { backgroundColor: "transparent" },
      destructive: { backgroundColor: tint(colors.destructive, colors.card) },
    },
    size: {
      sm: { height: control.sm, paddingHorizontal: space[3], borderRadius: radius.md },
      default: { height: control.default, paddingHorizontal: space[4], borderRadius: radius.lg },
      lg: { height: control.lg, paddingHorizontal: space[4], borderRadius: radius.lg },
      icon: { width: control.default, height: control.default, borderRadius: radius.lg },
      "icon-sm": { width: control.sm, height: control.sm, borderRadius: radius.md },
    },
    shape: { square: {}, circle: { borderRadius: radius.full } },
  },
  defaultVariants: { variant: "default", size: "default", shape: "square" },
}));

const usePressed = createVariants(({ colors }) => ({
  variants: {
    variant: {
      default: { backgroundColor: withAlpha(colors.primary, 0.85) },
      secondary: { backgroundColor: colors.input },
      ghost: { backgroundColor: colors.sidebarAccent },
      destructive: { backgroundColor: tint(colors.destructive, colors.card, 0.2) },
    },
  },
  defaultVariants: { variant: "default" },
}));

const useLabel = createVariants(({ colors }) => ({
  base: { fontWeight: fontWeight.semibold, fontSize: 15, lineHeight: 20, flexShrink: 1, textAlign: "center" },
  variants: {
    variant: {
      default: { color: colors.primaryForeground },
      secondary: { color: colors.secondaryForeground },
      ghost: { color: colors.secondaryForeground },
      destructive: { color: colors.destructive },
    },
    size: { sm: { fontSize: 14 }, default: {}, lg: {}, icon: {}, "icon-sm": {} },
  },
  defaultVariants: { variant: "default", size: "default" },
}));

export type ButtonProps = Omit<PressableProps, "children" | "style"> &
  VariantProps<typeof useButton> & {
    // Words, or icons and Texts. An icon alone needs an `accessibilityLabel`.
    children: ReactNode;
    // Layout only (flex, margins, alignSelf).
    style?: PressableProps["style"];
  };

export function Button({ variant, size, shape, children, disabled, style, ...props }: ButtonProps) {
  const look = useButton({ variant, size, shape });
  const pressed = usePressed({ variant });
  const label = useLabel({ variant, size });
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      style={(state) => [look, state.pressed && pressed, disabled && { opacity: 0.5 }, typeof style === "function" ? style(state) : style]}
      {...props}
    >
      <TextStyleProvider value={label}>{withText(children)}</TextStyleProvider>
    </Pressable>
  );
}
