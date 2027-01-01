import { nativeTheme } from "./native-color";
import { darkTheme, lightTheme, type Theme } from "./theme";

// The phone's and tablet's colours: the shared ones, but for these in dark mode. Each is
// a difference on purpose; one that both apps should have belongs in theme.ts.

const darkDifferences = {
  // There's no frame around a page here, so it takes the frame's green.
  page: "#141c17",
  // Cards stand on the darkest green, with a solid line around them, so they
  // are a little darker, and their grey text a little lighter.
  card: "#1f2a24",
  border: "#34443a",
  mutedForeground: "#b7c2b8",
  primaryForeground: "#141c17",
  secondary: "#34443a",
} as const satisfies Partial<Theme>;

export const lightColors: Theme = nativeTheme(lightTheme);

// As in CSS, dark keeps what it doesn't set itself.
export const darkColors: Theme = nativeTheme({ ...lightTheme, ...darkTheme, ...darkDifferences });
