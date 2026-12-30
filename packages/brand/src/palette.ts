// The brand's own colours (SLJ-266), the same in light and dark mode. The
// website (its own repo) has a copy: src/styles/site.css there.
//
// For decoration and as fills under dark green text: sage, apricot and
// cornflower are too pale to be text on white. Components normally use the
// theme's colours (theme.ts), which are made from these.
export const palette = {
  forest: "#2f4438",
  paper: "#f1ece2",
  sage: "#ced99d",
  apricot: "#e5955a",
  cornflower: "#a0b4db",
} as const;
