import type { ReactNode } from "react";
import { KeyboardAvoidingView, ScrollView, View, type ViewProps } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Defs, Path, Pattern, Rect } from "react-native-svg";

import { withAlpha } from "@/lib/color";
import { createStyles } from "@/theme/create-styles";
import { space, useTheme } from "@/theme/theme";

import { TextStyleProvider } from "./text";

// The desktop's SplitCard for a phone: a picture on the brand's green squared
// paper, and under it a white sheet with a step's words, choices and buttons.
// For setting up, not for working screens.
//
//   <SplitScreen>
//     <SplitScreenMedia><Logo variant="shapes" /></SplitScreenMedia>
//     <SplitScreenContent>…</SplitScreenContent>
//     <SplitScreenFooter><Button style={{ flex: 1 }}>Next</Button></SplitScreenFooter>
//   </SplitScreen>
//
// It all scrolls, so nothing is out of reach on a small phone or with the
// keyboard open; the footer is at the bottom when there's room.
const SHEET_RADIUS = 24;
const GRID = 26;

const useStyles = createStyles(({ colors }) => ({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1 },
  media: {
    minHeight: 220,
    alignItems: "center",
    justifyContent: "center",
    gap: space[2.5],
    paddingHorizontal: space[5],
    // The sheet covers the last of it.
    paddingBottom: space[6] + SHEET_RADIUS,
    backgroundColor: colors.brandForest,
  },
  grid: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 },
  content: {
    flexGrow: 1,
    marginTop: -SHEET_RADIUS,
    paddingHorizontal: space[5],
    paddingTop: space[4],
    gap: space[4],
    borderTopLeftRadius: SHEET_RADIUS,
    borderTopRightRadius: SHEET_RADIUS,
    backgroundColor: colors.background,
  },
  header: { flexDirection: "row", alignItems: "center", gap: space[2], minHeight: 36 },
  footer: { flexDirection: "row", gap: space[2.5], paddingHorizontal: space[5], paddingTop: space[4] },
}));

export function SplitScreen({ children }: { children: ReactNode }) {
  const styles = useStyles();
  return (
    <KeyboardAvoidingView behavior="padding" style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export function SplitScreenMedia({ children, style, ...props }: ViewProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const { top } = useSafeAreaInsets();
  return (
    <View style={[styles.media, { paddingTop: top + space[6] }, style]} {...props}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.grid}>
        <Svg height="100%" width="100%">
          <Defs>
            <Pattern height={GRID} id="grid" patternUnits="userSpaceOnUse" width={GRID}>
              <Path d={`M${GRID} 0H0V${GRID}`} fill="none" stroke={withAlpha(colors.brandPaper, 0.18)} strokeWidth={1} />
            </Pattern>
          </Defs>
          <Rect fill="url(#grid)" height="100%" width="100%" />
        </Svg>
      </View>
      <TextStyleProvider value={{ color: colors.brandPaper }}>{children}</TextStyleProvider>
    </View>
  );
}

export function SplitScreenContent({ style, ...props }: ViewProps) {
  return <View style={[useStyles().content, style]} {...props} />;
}

// The line over the title: the way back and which step this is.
export function SplitScreenHeader({ style, ...props }: ViewProps) {
  return <View style={[useStyles().header, style]} {...props} />;
}

export function SplitScreenFooter({ style, ...props }: ViewProps) {
  const { bottom } = useSafeAreaInsets();
  return <View style={[useStyles().footer, { paddingBottom: space[4] + bottom }, style]} {...props} />;
}
