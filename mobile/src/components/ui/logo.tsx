import { View } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";

import { createStyles } from "@/theme/create-styles";
import { fontFamily } from "@/theme/fonts";
import { fontWeight, useTheme } from "@/theme/theme";

import { Text } from "./text";

const SIZES = { sm: 40, default: 64, lg: 96 } as const;

// Znamo's logo, as on the desktop: four shapes, always together and in these
// colours. `tile` is the app icon, on its dark green square; `shapes` leaves
// the square out, for a surface that is that green already.
export function Logo({ size = "default", variant = "tile" }: { size?: keyof typeof SIZES; variant?: "tile" | "shapes" }) {
  const { colors } = useTheme();
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg height={SIZES[size]} viewBox={variant === "tile" ? "0 0 100 100" : "15 15 70 70"} width={SIZES[size]}>
        {variant === "tile" && <Rect fill={colors.brandForest} height={100} rx={24} width={100} />}
        <Circle cx={32} cy={32} fill={colors.brandSage} r={16} />
        <Path d="M68 16 84 48H52Z" fill={colors.brandApricot} />
        <Rect fill={colors.brandCornflower} height={32} rx={8} width={32} x={16} y={52} />
        <Circle cx={68} cy={68} fill="none" r={11.5} stroke={colors.brandPaper} strokeWidth={9} />
      </Svg>
    </View>
  );
}

const useStyles = createStyles(() => ({
  wordmark: { fontFamily: fontFamily.heading, fontSize: 36, lineHeight: 44, fontWeight: fontWeight.extrabold, letterSpacing: -1.8 },
}));

// The name as the brand writes it. A name, so it isn't translated.
export function Wordmark() {
  return <Text style={useStyles().wordmark}>znamo.</Text>;
}
