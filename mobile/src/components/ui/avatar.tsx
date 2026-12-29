import { createContext, useContext } from "react";
import { Image, type ImageSourcePropType, View, type ViewProps } from "react-native";

import { createStyles } from "@/theme/create-styles";
import { fontFamily } from "@/theme/fonts";
import { fontWeight, radius } from "@/theme/theme";

import { Text } from "./text";

// The desktop's Avatar: a person's picture in a circle of a colour.
//
//   <Avatar color="#ced99d" size="lg"><AvatarFigure source={…} /></Avatar>
//   <Avatar><AvatarPicture uri="file://…" /></Avatar>
//   <Avatar variant="empty"><Icon as={ImageUp} tone="muted" /></Avatar>  (one to add)
//   <Avatar color="#a0b4db"><AvatarInitials color="#2f4438">AP</AvatarInitials></Avatar>
//
// It's decoration beside a name, hidden from screen readers; where it stands
// alone, the control around it says what it is.
const SIZES = { default: 44, lg: 68, xl: 96, "2xl": 136 } as const;

const useStyles = createStyles(({ colors }) => ({
  root: { alignItems: "center", justifyContent: "center", overflow: "hidden", borderRadius: radius.full, backgroundColor: colors.muted },
  empty: { borderWidth: 1.5, borderStyle: "dashed", borderColor: colors.mutedForeground, backgroundColor: "transparent" },
  picture: { width: "100%", height: "100%" },
  // Standing on the circle's lower edge, the colour around it. The pictures
  // are square, the character touching their sides and bottom.
  figure: { position: "absolute", bottom: 0, left: "8%", width: "84%", height: "84%" },
}));

const SizeContext = createContext<number>(SIZES.default);

export type AvatarProps = ViewProps & { color?: string; size?: keyof typeof SIZES; variant?: "default" | "empty" };

export function Avatar({ color, size = "default", style, variant = "default", ...props }: AvatarProps) {
  const styles = useStyles();
  const diameter = SIZES[size];
  return (
    <SizeContext value={diameter}>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.root, variant === "empty" && styles.empty, { width: diameter, height: diameter }, color !== undefined && { backgroundColor: color }, style]}
        {...props}
      />
    </SizeContext>
  );
}

export function AvatarFigure({ source }: { source: ImageSourcePropType }) {
  return <Image resizeMode="contain" source={source} style={useStyles().figure} />;
}

// The person's own picture, filling the circle.
export function AvatarPicture({ uri }: { uri: string }) {
  return <Image resizeMode="cover" source={{ uri }} style={useStyles().picture} />;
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
