import { View } from "react-native";
import Svg, { Defs, Path, Pattern, Rect } from "react-native-svg";

import { createStyles } from "@/theme/create-styles";
import { useTheme } from "@/theme/theme";

// The brand's squares, like school paper, filling the box they're put in,
// behind what comes after them. `Screen surface="squared"` has them; only for
// main pages, empty states and start pages, never behind something to read or
// fill in. `color`: on another surface than the screen's.
const SQUARE = 26;

const useStyles = createStyles(() => ({
  root: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 },
}));

export function SquaredPaper({ color }: { color?: string }) {
  const { colors } = useTheme();
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none" style={useStyles().root}>
      <Svg height="100%" width="100%">
        <Defs>
          <Pattern height={SQUARE} id="squares" patternUnits="userSpaceOnUse" width={SQUARE}>
            <Path d={`M${SQUARE} 0H0V${SQUARE}`} fill="none" stroke={color ?? colors.paperLine} strokeWidth={1} />
          </Pattern>
        </Defs>
        <Rect fill="url(#squares)" height="100%" width="100%" />
      </Svg>
    </View>
  );
}
