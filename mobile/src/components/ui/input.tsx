import Search from "lucide-react-native/icons/search";
import { TextInput, type TextInputProps, View } from "react-native";

import { createStyles } from "@/theme/create-styles";
import { fontFamily } from "@/theme/fonts";
import { control, radius, space, useTheme } from "@/theme/theme";

import { Icon } from "./icon";

// The desktop's Input at finger size: one line of text, 44pt tall.
const useStyles = createStyles(({ colors }) => ({
  root: {
    height: control.default,
    paddingHorizontal: space[3],
    borderWidth: 1,
    borderColor: colors.input,
    borderRadius: radius.lg,
    backgroundColor: colors.background,
    color: colors.foreground,
    fontFamily: fontFamily.sans,
    fontSize: 15,
  },
  search: { height: control.lg, paddingLeft: space[3.5] + 20 + space[2.5], borderColor: colors.border, backgroundColor: colors.card },
  searchIcon: { position: "absolute", top: 0, bottom: 0, left: space[3.5], justifyContent: "center" },
}));

export type InputProps = Omit<TextInputProps, "placeholderTextColor">;

export function Input({ style, ...props }: InputProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  return <TextInput placeholderTextColor={colors.mutedForeground} style={[styles.root, style]} {...props} />;
}

// The field over a long list that narrows it down.
export function SearchInput(props: Omit<InputProps, "style">) {
  const styles = useStyles();
  return (
    <View>
      <Input accessibilityRole="search" autoCorrect={false} returnKeyType="search" style={styles.search} {...props} />
      <View pointerEvents="none" style={styles.searchIcon}>
        <Icon as={Search} tone="muted" />
      </View>
    </View>
  );
}
