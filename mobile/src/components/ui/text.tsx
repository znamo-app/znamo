import { Children, createContext, type ReactNode, useContext, useMemo } from "react";
import { type StyleProp, Text as NativeText, type TextProps as NativeTextProps, type TextStyle } from "react-native";

import { createStyles } from "@/theme/create-styles";
import { fontFamily } from "@/theme/fonts";
import { fontWeight } from "@/theme/theme";

// All text in the app. The web inherits type from CSS; React Native doesn't,
// so a component that holds text (Button, Badge, Alert) says how text and
// icons in it look with a TextStyleProvider, and `Text` and `Icon` follow it.
// Anywhere else, a piece of text names its role (`variant`) and, if not the
// default, its colour (`tone`). What's named on the text itself wins.
const useStyles = createStyles(({ colors }) => ({
  // Variants: the type scale. Titles and headings are in Manrope.
  title: { fontFamily: fontFamily.heading, fontSize: 28, lineHeight: 34, fontWeight: fontWeight.extrabold, letterSpacing: -0.7 },
  heading: { fontFamily: fontFamily.heading, fontSize: 18, lineHeight: 24, fontWeight: fontWeight.bold, letterSpacing: -0.3 },
  body: { fontFamily: fontFamily.sans, fontSize: 15, lineHeight: 21 },
  // A lesson's own text: larger, with room between lines for reading.
  lesson: { fontFamily: fontFamily.sans, fontSize: 17, lineHeight: 27 },
  caption: { fontFamily: fontFamily.sans, fontSize: 13, lineHeight: 18 },
  // A small heading above a group (the desktop's Eyebrow).
  eyebrow: { fontFamily: fontFamily.sans, fontSize: 12, lineHeight: 16, fontWeight: fontWeight.semibold, letterSpacing: 0.7, textTransform: "uppercase" },
  // Tones.
  default: { color: colors.foreground },
  muted: { color: colors.mutedForeground },
  primary: { color: colors.primary },
  success: { color: colors.success },
  warning: { color: colors.warning },
  destructive: { color: colors.destructive },
  // Weights, for a word or a line that needs it.
  medium: { fontWeight: fontWeight.medium },
  semibold: { fontWeight: fontWeight.semibold },
}));

export type TextVariant = "title" | "heading" | "body" | "lesson" | "caption" | "eyebrow";
export type TextTone = "default" | "muted" | "primary" | "success" | "warning" | "destructive";

export type TextProps = Omit<NativeTextProps, "style"> & {
  variant?: TextVariant;
  tone?: TextTone;
  weight?: "medium" | "semibold";
  // Layout only (margins, flex, alignment): the look comes from the variants.
  style?: NativeTextProps["style"];
};

const TextStyleContext = createContext<TextStyle | null>(null);

// How text and icons inside a component look, for that component to set. One
// inside another adds to it (an alert's title: the alert's colour, bolder).
export function TextStyleProvider({ value, children }: { value: TextStyle; children: ReactNode }) {
  const outer = useContext(TextStyleContext);
  const style = useMemo(() => ({ ...outer, ...value }), [outer, value]);
  return <TextStyleContext value={style}>{children}</TextStyleContext>;
}

// The style text would have here, for what isn't Text but goes with it (Icon).
export function useInheritedTextStyle(): TextStyle | null {
  return useContext(TextStyleContext);
}

export function Text({ variant, tone, weight, style, ...props }: TextProps) {
  const styles = useStyles();
  const inherited = useInheritedTextStyle();
  // An eyebrow or caption is muted unless told otherwise; the rest are default.
  const ownTone = tone ?? (variant === "eyebrow" || variant === "caption" ? "muted" : undefined);
  const look: StyleProp<TextStyle> = [
    styles.body,
    styles.default,
    inherited,
    variant && styles[variant],
    ownTone && styles[ownTone],
    weight && styles[weight],
    style,
  ];
  return <NativeText accessibilityRole={variant === "title" || variant === "heading" ? "header" : undefined} style={look} {...props} />;
}

// Children for a component that holds text: words written straight in it
// (`<Button>Save</Button>`) become a Text, which React Native needs. Anything
// else is left as it is.
export function withText(children: ReactNode): ReactNode {
  const parts = Children.toArray(children);
  if (parts.length > 0 && parts.every(isWords)) return <Text>{parts.join("")}</Text>;
  return parts.map((part, index) => (isWords(part) ? <Text key={index}>{part}</Text> : part));
}

function isWords(part: ReactNode): part is string | number {
  return typeof part === "string" || typeof part === "number";
}
