import type { Tabs } from "expo-router";
import type { LucideIcon } from "lucide-react-native";
import type { ComponentProps } from "react";
import type { ColorValue } from "react-native";

import { fontFamily } from "@/theme/fonts";
import { fontWeight, type Theme } from "@/theme/theme";

import { Icon } from "./icon";
import { TextStyleProvider } from "./text";

// The bottom tab bar's look, for <Tabs screenOptions={tabBarOptions(theme)}>.
type TabsOptions = NonNullable<ComponentProps<typeof Tabs>["screenOptions"]>;

export function tabBarOptions({ colors }: Theme): Exclude<TabsOptions, (...args: never[]) => unknown> {
  return {
    headerShown: false,
    tabBarActiveTintColor: colors.primary,
    tabBarInactiveTintColor: colors.mutedForeground,
    tabBarStyle: { backgroundColor: colors.background, borderTopColor: colors.border },
    tabBarLabelStyle: { fontFamily: fontFamily.sans, fontSize: 11, lineHeight: 14, fontWeight: fontWeight.semibold },
    tabBarLabelPosition: "below-icon",
  };
}

// A tab's icon, in the colour its label has: `options={{ tabBarIcon: tabIcon(BookOpen) }}`.
export function tabIcon(icon: LucideIcon) {
  return function TabIcon({ color }: { color: ColorValue }) {
    return (
      <TextStyleProvider value={{ color }}>
        <Icon as={icon} size="lg" />
      </TextStyleProvider>
    );
  };
}
