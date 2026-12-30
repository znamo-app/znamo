import { nativeTheme } from "./native-color";
import { darkTheme, lightTheme, type Theme } from "./theme";

// The phone's and tablet's colours: the shared ones, but for these. Each is
// a difference on purpose; one that both apps should have belongs in theme.ts.

const lightDifferences = {
  // Sand, for a button that isn't the main one. The shared colour is paper,
  // which is the screen behind the button here.
  secondary: "#e4ddce",
  // Fainter than the computer's: here main screens stand on the squares, not
  // only the start pages.
  paperLine: "rgb(47 68 56 / 5%)",
} as const satisfies Partial<Theme>;

const darkDifferences = {
  // Cards stand on the darkest green, with a solid line around them, so they
  // are a little darker, and their grey text a little lighter.
  card: "#1f2a24",
  border: "#34443a",
  mutedForeground: "#b7c2b8",
  primaryForeground: "#141c17",
  secondary: "#34443a",
  sidebarAccent: "#34443a",
} as const satisfies Partial<Theme>;

export const lightColors: Theme = nativeTheme({ ...lightTheme, ...lightDifferences });

// As in CSS, dark keeps what it doesn't set itself.
export const darkColors: Theme = nativeTheme({ ...lightTheme, ...darkTheme, ...darkDifferences });
