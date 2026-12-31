import { darkColors, lightColors } from "@znamo/brand/phone";
import { baseRadius, type Theme as Colors } from "@znamo/brand/theme";
import { useColorScheme, useWindowDimensions } from "react-native";

// The phone app's design tokens. Colours come from the brand package
// (@znamo/brand/phone); sizes are the desktop's, scaled for fingers: every
// control is at least 44pt tall (Apple's and Material's minimum touch target).

export type { Colors };

export const space = {
  0: 0,
  0.5: 2,
  1: 4,
  1.5: 6,
  2: 8,
  2.5: 10,
  3: 12,
  3.5: 14,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
} as const;

// The desktop's radius scale (Tailwind's --radius-*: multiples of --radius).
export const radius = {
  sm: Math.round(baseRadius * 0.6),
  md: Math.round(baseRadius * 0.8),
  lg: baseRadius,
  xl: Math.round(baseRadius * 1.4),
  full: 999,
} as const;

// Touch targets, in pt.
export const control = {
  sm: 36,
  default: 44,
  lg: 48,
} as const;

export const fontWeight = {
  regular: "400",
  medium: "500",
  semibold: "600",
  bold: "700",
  extrabold: "800",
} as const;

// At least this wide is a tablet (Android's own line for one).
const TABLET_WIDTH = 600;

export function useIsTablet(): boolean {
  return useWindowDimensions().width >= TABLET_WIDTH;
}

export type Theme = {
  scheme: "light" | "dark";
  colors: Colors;
};

const lightTheme: Theme = { scheme: "light", colors: lightColors };
const darkTheme: Theme = { scheme: "dark", colors: darkColors };

// The theme for the phone's light/dark setting. app.json keeps the app light
// for now ("userInterfaceStyle"), so this answers light until that changes.
export function useTheme(): Theme {
  return useColorScheme() === "dark" ? darkTheme : lightTheme;
}
