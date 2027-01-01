import { palette } from "./palette";

// The apps' colours, by what they're for: the source of both the desktop's CSS
// variables (theme.css, written from this file) and the phone's colours
// (phone.ts). To change one, edit it here and run `npm run brand`.
//
// A colour is written as CSS: `#rrggbb`, `oklch(L C H)`, `rgb(R G B / A%)`, or
// `var(--other)` for one that follows another, also when a program's theme
// recolours that one. In any other form the phone can't read it, and a test says so.

// Dark green text and the blue of links: darker than the palette's, to be read.
// Sand: a shade darker than paper, for what's around or on it.
const SAND = "#e4ddce";
const INK = "#25352c";
const LINK = "#3d5a99";

export const lightTheme = {
  // What's read or written on: lessons, the editor.
  background: "#ffffff",
  // The other pages, for white cards to stand on, and quiet fills there (a row
  // pointed at, a group's band).
  page: palette.paper,
  pageMuted: "#e8e1d3",
  foreground: INK,
  card: "#ffffff",
  cardForeground: INK,
  popover: "#ffffff",
  popoverForeground: INK,
  primary: palette.forest,
  primaryForeground: palette.paper,
  secondary: SAND,
  secondaryForeground: palette.forest,
  muted: "#f7f4ed",
  mutedForeground: "#55645a",
  accent: "#eef1da",
  accentForeground: palette.forest,
  destructive: "oklch(0.577 0.245 27.325)",
  success: "oklch(0.596 0.145 163.225)",
  warning: "oklch(0.666 0.179 58.318)",
  // A run of right answers: yellow, the count a shade darker to stay readable
  // on white.
  streak: "oklch(0.795 0.184 86.047)",
  streakForeground: "oklch(0.681 0.162 75.834)",
  // Grade band colours the theme has no other name for. Gold is the warning
  // amber here, a deeper amber in dark mode, where the warning colour is nearly
  // yellow.
  gold: "oklch(0.666 0.179 58.318)",
  orange: "oklch(0.646 0.222 41.116)",
  purple: "oklch(0.558 0.218 302.3)",
  info: LINK,
  // Something new: a label, or a dot on a picture. A deeper apricot, for white words.
  notice: "#c4581c",
  noticeForeground: "#ffffff",
  border: "#e2dccf",
  input: "#d3ccbc",
  ring: LINK,
  chart1: palette.sage,
  chart2: palette.cornflower,
  chart3: palette.apricot,
  chart4: "#5b7a68",
  chart5: palette.forest,
  brandForest: palette.forest,
  brandPaper: palette.paper,
  brandSage: palette.sage,
  brandApricot: palette.apricot,
  brandCornflower: palette.cornflower,
  // An answer the student picked, not yet checked. Apart from `primary` because
  // in dark mode that is sage, too near the green of a right answer.
  picked: "var(--primary)",
  // The lines of the squared paper.
  paperLine: "rgb(47 68 56 / 5%)",
  // The app's frame, around the page.
  sidebar: SAND,
  sidebarForeground: INK,
  sidebarPrimary: palette.forest,
  sidebarPrimaryForeground: palette.paper,
  sidebarAccent: "#d9d0bd",
  sidebarAccentForeground: palette.forest,
  sidebarBorder: "#cfc6b4",
  sidebarRing: LINK,
} as const;

export type ColorName = keyof typeof lightTheme;
export type Theme = Record<ColorName, string>;

// What dark mode changes; the rest (the brand's own colours) stays.
export const darkTheme = {
  // The page is slightly lighter than the frame around it (`sidebar`).
  background: "#1a241e",
  page: "#1a241e",
  pageMuted: "#26332b",
  foreground: palette.paper,
  card: "#202c25",
  cardForeground: palette.paper,
  popover: "#24312a",
  popoverForeground: palette.paper,
  primary: palette.sage,
  primaryForeground: INK,
  secondary: "#2c3a32",
  secondaryForeground: palette.paper,
  muted: "#26332b",
  mutedForeground: "#aebaaf",
  accent: "#2f3f35",
  accentForeground: palette.paper,
  destructive: "oklch(0.704 0.191 22.216)",
  success: "oklch(0.765 0.177 163.223)",
  warning: "oklch(0.828 0.189 84.429)",
  streak: "oklch(0.852 0.199 91.936)",
  streakForeground: "oklch(0.852 0.199 91.936)",
  gold: "oklch(0.769 0.188 70.08)",
  orange: "oklch(0.705 0.213 47.604)",
  purple: "oklch(0.714 0.203 305.504)",
  info: palette.cornflower,
  border: "rgb(241 236 226 / 12%)",
  input: "rgb(241 236 226 / 18%)",
  ring: palette.cornflower,
  chart1: palette.sage,
  chart2: palette.cornflower,
  chart3: palette.apricot,
  chart4: "#7f9b8b",
  chart5: "#4d6a5a",
  picked: "var(--brand-apricot)",
  paperLine: "rgb(206 217 157 / 5.5%)",
  sidebar: "#141c17",
  sidebarForeground: palette.paper,
  sidebarPrimary: palette.sage,
  sidebarPrimaryForeground: INK,
  sidebarAccent: "#26332b",
  sidebarAccentForeground: palette.paper,
  sidebarBorder: "rgb(241 236 226 / 12%)",
  sidebarRing: palette.cornflower,
} as const satisfies Partial<Theme>;

const PRINT_INK = "#1c1917";
const PRINT_GREY = "#f5f5f4";

// Printed output is paper, not a themed screen: near-black text on white,
// whichever mode the app is in. Dark mode's pale text would vanish, and the
// light theme's green text would print as gray.
export const printTheme = {
  picked: "var(--primary)",
  background: "#ffffff",
  page: "#ffffff",
  pageMuted: PRINT_GREY,
  foreground: PRINT_INK,
  card: "#ffffff",
  cardForeground: PRINT_INK,
  popover: "#ffffff",
  popoverForeground: PRINT_INK,
  primary: palette.forest,
  primaryForeground: palette.paper,
  secondary: PRINT_GREY,
  secondaryForeground: PRINT_INK,
  muted: PRINT_GREY,
  mutedForeground: "#57534e",
  accent: PRINT_GREY,
  accentForeground: PRINT_INK,
  destructive: lightTheme.destructive,
  success: lightTheme.success,
  warning: lightTheme.warning,
  info: LINK,
  border: "#e0dedb",
  input: "#e0dedb",
  ring: LINK,
  sidebar: lightTheme.sidebar,
  sidebarForeground: lightTheme.sidebarForeground,
  sidebarPrimary: lightTheme.sidebarPrimary,
  sidebarPrimaryForeground: lightTheme.sidebarPrimaryForeground,
  sidebarAccent: lightTheme.sidebarAccent,
  sidebarAccentForeground: lightTheme.sidebarAccentForeground,
  sidebarBorder: lightTheme.sidebarBorder,
  sidebarRing: lightTheme.sidebarRing,
} as const satisfies Partial<Theme>;

// The corners the apps' sizes are multiples of, in px.
export const baseRadius = 10;
