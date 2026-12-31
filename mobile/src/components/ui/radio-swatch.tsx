import { Pressable, type PressableProps, View, type ViewProps } from "react-native";

import { createStyles } from "@/theme/create-styles";
import { control, radius, space } from "@/theme/theme";

// Round things to pick one of: colours (the desktop's RadioSwatch), or
// anything round, such as an Avatar, in a RadioRing. The picked one has a ring.
//
//   <RadioRow accessibilityLabel="Background colour">
//     <RadioSwatch accessibilityLabel="Sage" checked color="#ced99d" onPress={…} />
//   </RadioRow>
const useStyles = createStyles(({ colors }) => ({
  row: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: space[2] },
  ring: { alignItems: "center", justifyContent: "center", padding: 3, borderWidth: 3, borderColor: "transparent", borderRadius: radius.full },
  checked: { borderColor: colors.primary },
  pressed: { borderColor: colors.input },
  swatch: { width: control.default - 12, height: control.default - 12, borderWidth: 1, borderColor: colors.input, borderRadius: radius.full },
}));

export function RadioRow({ style, ...props }: ViewProps) {
  return <View accessibilityRole="radiogroup" style={[useStyles().row, style]} {...props} />;
}

export type RadioRingProps = Omit<PressableProps, "style"> & {
  accessibilityLabel: string;
  checked: boolean;
};

export function RadioRing({ checked, ...props }: RadioRingProps) {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked }}
      style={({ pressed }) => [styles.ring, pressed && styles.pressed, checked && styles.checked]}
      {...props}
    />
  );
}

export function RadioSwatch({ color, ...props }: Omit<RadioRingProps, "children"> & { color: string }) {
  return (
    <RadioRing {...props}>
      <View style={[useStyles().swatch, { backgroundColor: color }]} />
    </RadioRing>
  );
}
