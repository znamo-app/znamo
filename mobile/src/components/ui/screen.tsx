import type { ReactNode } from "react";
import { KeyboardAvoidingView, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { createStyles } from "@/theme/create-styles";
import { space, useIsTablet } from "@/theme/theme";

import { SquaredPaper } from "./squared-paper";

// A screen: a fixed header, a scrolling column of content and an optional
// fixed footer (the screen's main action, in thumb reach). It keeps clear of
// the status bar and of the phone's gesture bar or buttons, by the insets the
// system reports. The footer stays above the keyboard.
//
// `surface`: "frame" is the brand's paper (the desktop's sidebar colour) with
// cards on it; "squared" is that with faint squares that stay still while it
// scrolls, for main pages and start pages; "page" is plain white, for reading
// a lesson.
const useStyles = createStyles(({ colors }) => ({
  frame: { flex: 1, backgroundColor: colors.sidebar },
  squared: { flex: 1, backgroundColor: colors.sidebar },
  page: { flex: 1, backgroundColor: colors.background },
  content: { padding: space[4], gap: space[4] },
  // A main page on a tablet has more room around it.
  wide: { paddingHorizontal: space[8], gap: space[6] },
  center: { flexGrow: 1, justifyContent: "center" },
  footer: { paddingHorizontal: space[4], paddingTop: space[3], gap: space[2.5], flexDirection: "row", backgroundColor: colors.background, borderTopWidth: 1, borderTopColor: colors.border },
}));

export type ScreenProps = {
  // From edge to edge above the content, scrolling with it (a banner).
  banner?: ReactNode;
  // "center": in the middle of the screen when there's room.
  align?: "top" | "center";
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  surface?: "frame" | "page" | "squared";
};

export function Screen({ align = "top", banner, header, footer, children, surface = "frame" }: ScreenProps) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { bottom } = insets;
  const isWide = useIsTablet() && surface === "squared";
  return (
    <KeyboardAvoidingView behavior="padding" enabled={!!footer} style={[styles[surface], { paddingTop: insets.top }]}>
      {surface === "squared" && <SquaredPaper />}
      {header}
      <ScrollView
        contentContainerStyle={[styles.content, isWide && styles.wide, align === "center" && styles.center, !footer && { paddingBottom: space[4] + bottom }]}
        keyboardShouldPersistTaps="handled"
      >
        {banner && <View style={{ marginHorizontal: isWide ? -space[8] : -space[4], marginTop: -space[4] }}>{banner}</View>}
        {children}
      </ScrollView>
      {footer && <View style={[styles.footer, { paddingBottom: space[3] + bottom }]}>{footer}</View>}
    </KeyboardAvoidingView>
  );
}
