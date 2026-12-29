import type { ReactNode } from "react";
import { KeyboardAvoidingView, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { createStyles } from "@/theme/create-styles";
import { space } from "@/theme/theme";

// A screen: a fixed header, a scrolling column of content and an optional
// fixed footer (the screen's main action, in thumb reach). It keeps clear of
// the status bar and, unless a tab bar sits below (`inTabs`), of the
// phone's gesture bar or buttons, by the insets the system reports. The footer
// stays above the keyboard.
//
// `surface`: "frame" is the brand's paper (the desktop's sidebar colour) with
// cards on it; "page" is plain white, for reading a lesson.
const useStyles = createStyles(({ colors }) => ({
  frame: { flex: 1, backgroundColor: colors.sidebar },
  page: { flex: 1, backgroundColor: colors.background },
  content: { padding: space[4], gap: space[4] },
  center: { flexGrow: 1, justifyContent: "center" },
  footer: { paddingHorizontal: space[4], paddingTop: space[3], gap: space[2.5], flexDirection: "row", backgroundColor: colors.background, borderTopWidth: 1, borderTopColor: colors.border },
}));

export type ScreenProps = {
  // "center": in the middle of the screen when there's room.
  align?: "top" | "center";
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  surface?: "frame" | "page";
  // A tab screen: the tab bar below already keeps clear of the gesture bar.
  inTabs?: boolean;
};

export function Screen({ align = "top", header, footer, children, surface = "frame", inTabs = false }: ScreenProps) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const bottom = inTabs ? 0 : insets.bottom;
  return (
    <KeyboardAvoidingView behavior="padding" enabled={!!footer} style={[styles[surface], { paddingTop: insets.top }]}>
      {header}
      <ScrollView
        contentContainerStyle={[styles.content, align === "center" && styles.center, !footer && { paddingBottom: space[4] + bottom }]}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
      {footer && <View style={[styles.footer, { paddingBottom: space[3] + bottom }]}>{footer}</View>}
    </KeyboardAvoidingView>
  );
}
