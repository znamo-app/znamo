import { Pressable, View, type ViewProps } from "react-native";

import { createStyles } from "@/theme/create-styles";
import { control, fontWeight, radius, space } from "@/theme/theme";

import { Text, TextStyleProvider } from "./text";

// Which part of a list to show, one at a time.
//
//   <FilterChips>
//     <FilterChip onPress={…} selected>All</FilterChip>
//     <FilterChip onPress={…} selected={false}>Courses</FilterChip>
//   </FilterChips>
const useStyles = createStyles(({ colors }) => ({
  group: { flexDirection: "row", flexWrap: "wrap", gap: space[1.5] },
  chip: {
    minHeight: control.default,
    justifyContent: "center",
    paddingHorizontal: space[3],
    borderWidth: 1,
    borderRadius: radius.full,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  pressed: { backgroundColor: colors.muted },
  selected: { borderColor: colors.primary, backgroundColor: colors.primary },
  label: { fontWeight: fontWeight.semibold, color: colors.cardForeground },
  selectedLabel: { fontWeight: fontWeight.semibold, color: colors.primaryForeground },
}));

export function FilterChips({ style, ...props }: ViewProps) {
  return <View accessibilityRole="radiogroup" style={[useStyles().group, style]} {...props} />;
}

export function FilterChip({ children, onPress, selected }: { children: string; onPress: () => void; selected: boolean }) {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, pressed && styles.pressed, selected && styles.selected]}
    >
      <TextStyleProvider value={selected ? styles.selectedLabel : styles.label}>
        <Text>{children}</Text>
      </TextStyleProvider>
    </Pressable>
  );
}
