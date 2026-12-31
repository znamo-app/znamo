import ArrowLeft from "lucide-react-native/icons/arrow-left";
import X from "lucide-react-native/icons/x";
import { createContext, useContext } from "react";
import { View, type ViewProps } from "react-native";

import { createVariants, type VariantProps } from "@/theme/create-variants";
import { control, fontWeight, space, useIsTablet } from "@/theme/theme";

import { Button } from "./button";
import { Icon } from "./icon";
import { Text, type TextProps, TextStyleProvider } from "./text";

// The top of a screen, for Screen's `header`.
//
// A main page's, with a big title:
//   <ScreenHeader variant="main">
//     <ScreenHeaderTitle>Znamo</ScreenHeaderTitle>
//     <ScreenHeaderActions>…</ScreenHeaderActions>
//   </ScreenHeader>
//
// A screen opened from another, with a way out:
//   <ScreenHeader>
//     <ScreenHeaderLeave label="Close" onPress={…} to="close" />
//     <ScreenHeaderContent>
//       <ScreenHeaderDescription>…</ScreenHeaderDescription>
//       <ScreenHeaderTitle>…</ScreenHeaderTitle>
//     </ScreenHeaderContent>
//   </ScreenHeader>
const useHeader = createVariants(() => ({
  base: { flexDirection: "row", alignItems: "center" },
  variants: {
    variant: {
      stack: { gap: space[1], paddingHorizontal: space[2], paddingVertical: space[1], minHeight: control.lg + space[2] },
      main: { justifyContent: "space-between", gap: space[2], paddingHorizontal: space[4], paddingVertical: space[2] },
    },
  },
  defaultVariants: { variant: "stack" },
}));

type HeaderVariant = NonNullable<VariantProps<typeof useHeader>["variant"]>;
const HeaderVariantContext = createContext<HeaderVariant>("stack");

export function ScreenHeader({ variant = "stack", style, ...props }: ViewProps & { variant?: HeaderVariant }) {
  const look = useHeader({ variant });
  // In line with Screen's wider margins there.
  const isWide = useIsTablet() && variant === "main";
  return (
    <HeaderVariantContext value={variant}>
      <View style={[look, isWide && { paddingHorizontal: space[8], paddingTop: space[4] }, style]} {...props} />
    </HeaderVariantContext>
  );
}

// "back" returns to the screen before; "close" leaves a task (Import, a lesson).
export function ScreenHeaderLeave({ to, label, onPress }: { to: "back" | "close"; label: string; onPress: () => void }) {
  return (
    <Button accessibilityLabel={label} onPress={onPress} shape="circle" size="icon" variant="ghost">
      <Icon as={to === "back" ? ArrowLeft : X} size="lg" />
    </Button>
  );
}

export function ScreenHeaderContent({ style, ...props }: ViewProps) {
  return <View style={[{ flex: 1, minWidth: 0 }, style]} {...props} />;
}

const STACK_TITLE = { fontSize: 15, lineHeight: 20, fontWeight: fontWeight.semibold } as const;

export function ScreenHeaderTitle(props: Omit<TextProps, "variant" | "weight">) {
  if (useContext(HeaderVariantContext) === "main") return <Text numberOfLines={1} variant="title" {...props} />;
  return (
    <TextStyleProvider value={STACK_TITLE}>
      <Text accessibilityRole="header" numberOfLines={1} {...props} />
    </TextStyleProvider>
  );
}

// A small line over the title: where this is (the course, the question's number).
export function ScreenHeaderDescription(props: Omit<TextProps, "variant">) {
  return <Text numberOfLines={1} variant="caption" {...props} />;
}

export function ScreenHeaderActions({ style, ...props }: ViewProps) {
  return <View style={[{ marginLeft: "auto", flexDirection: "row", alignItems: "center", gap: space[2] }, style]} {...props} />;
}
