import { createContext, useContext } from "react";
import { Image, type ImageSourcePropType, View, type ViewProps } from "react-native";

import { createStyles } from "@/theme/create-styles";
import { fontFamily } from "@/theme/fonts";
import { fontWeight, radius } from "@/theme/theme";

import { Text } from "./text";

// The desktop's Avatar: a person's picture in a circle of a colour.
//
//   <Avatar color="#ced99d" size="lg"><AvatarFigure source={…} /></Avatar>
//   <Avatar color="#a0b4db"><AvatarInitials color="#2f4438">AP</AvatarInitials></Avatar>
//
// It's decoration beside a name, hidden from screen readers; where it stands
// alone, the control around it says what it is.
const SIZES = { default: 40, lg: 68, xl: 136 } as const;

const useStyles = createStyles(({ colors }) => ({
  root: { alignItems: "center", justifyContent: "center", overflow: "hidden", borderRadius: radius.full, backgroundColor: colors.muted },
  // Standing on the circle's lower edge, the colour around it. The pictures
  // are square, the character touching their sides and bottom.
  figure: { position: "absolute", bottom: 0, left: "8%", width: "84%", height: "84%" },
}));

const SizeContext = createContext<number>(SIZES.default);

export function Avatar({ color, size = "default", style, ...props }: ViewProps & { color?: string; size?: keyof typeof SIZES }) {
  const styles = useStyles();
  const diameter = SIZES[size];
  return (
    <SizeContext value={diameter}>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.root, { width: diameter, height: diameter }, color !== undefined && { backgroundColor: color }, style]}
        {...props}
      />
    </SizeContext>
  );
}

export function AvatarFigure({ source }: { source: ImageSourcePropType }) {
  return <Image resizeMode="contain" source={source} style={useStyles().figure} />;
}

// One or two letters instead of a picture, sized to the circle.
export function AvatarInitials({ children, color }: { children: string; color: string }) {
  const diameter = useContext(SizeContext);
  return (
    <Text
      allowFontScaling={false}
      numberOfLines={1}
      style={{ color, fontFamily: fontFamily.heading, fontSize: diameter * 0.4, lineHeight: diameter * 0.52, fontWeight: fontWeight.bold }}
    >
      {children}
    </Text>
  );
}
