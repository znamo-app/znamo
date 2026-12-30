import type { LucideIcon } from "lucide-react-native";

import { useTheme } from "@/theme/theme";

import { type TextTone, useInheritedTextStyle } from "./text";

// A Lucide icon, the desktop's set. In a button, badge or alert it takes the
// text's colour. Import each icon by its own path, so the app carries only the
// ones it uses (Metro doesn't drop the rest):
//
//   import QrCode from "lucide-react-native/icons/qr-code";
//   <Icon as={QrCode} />
//
// Icons are decoration, hidden from screen readers: the button or row around
// one says what it does.
const SIZES = { sm: 16, default: 20, lg: 24, xl: 40 } as const;

export type IconProps = {
  as: LucideIcon;
  size?: keyof typeof SIZES;
  tone?: TextTone;
};

export function Icon({ as: Glyph, size = "default", tone }: IconProps) {
  const { colors } = useTheme();
  const inherited = useInheritedTextStyle();
  const tones: Record<TextTone, string> = {
    default: colors.foreground,
    muted: colors.mutedForeground,
    primary: colors.primary,
    success: colors.success,
    warning: colors.warning,
    destructive: colors.destructive,
  };
  const color = tone ? tones[tone] : (inherited?.color ?? colors.foreground);
  return <Glyph accessibilityElementsHidden color={color} importantForAccessibility="no-hide-descendants" size={SIZES[size]} />;
}
