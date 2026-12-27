import { useTranslation } from "react-i18next";
import { Tabs } from "expo-router";
import BookOpen from "lucide-react-native/icons/book-open";
import Library from "lucide-react-native/icons/library";
import Radio from "lucide-react-native/icons/radio";

import { tabBarOptions, tabIcon } from "@/components/ui/tab-bar";
import { useTheme } from "@/theme/theme";

// The three tabs: Learn (your courses), Programs, Channels. Import isn't a
// tab: the button at the top of each opens it. The icons are the desktop
// sidebar's.
export default function TabsLayout() {
  const { t } = useTranslation();
  const theme = useTheme();
  return (
    <Tabs screenOptions={tabBarOptions(theme)}>
      <Tabs.Screen name="index" options={{ tabBarIcon: tabIcon(BookOpen), title: t("mobile.tabs.learn") }} />
      <Tabs.Screen name="programs" options={{ tabBarIcon: tabIcon(Library), title: t("mobile.tabs.programs") }} />
      <Tabs.Screen name="channels" options={{ tabBarIcon: tabIcon(Radio), title: t("mobile.tabs.channels") }} />
    </Tabs>
  );
}
