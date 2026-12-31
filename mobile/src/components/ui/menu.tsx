import { type ComponentRef, createContext, type ReactNode, useContext, useRef, useState } from "react";
import { Modal, Pressable, type PressableProps, useWindowDimensions, View, type ViewProps } from "react-native";

import { withAlpha } from "@/lib/color";
import { createStyles } from "@/theme/create-styles";
import { control, fontWeight, radius, space, useIsTablet } from "@/theme/theme";

import { Button, type ButtonProps } from "./button";
import { Text, type TextProps, TextStyleProvider } from "./text";

// The desktop's DropdownMenu: a card that opens under the control that was
// pressed, over the dimmed screen. It closes when something in it is picked,
// or by pressing anywhere else.
//
//   <Menu>
//     <MenuTrigger accessibilityLabel="Your profile"><Avatar … /></MenuTrigger>
//     <MenuContent closeLabel="Close the menu">
//       <MenuHeader>…</MenuHeader>
//       <MenuSeparator />
//       <MenuItem onPress={…}>
//         <Icon as={UsersRound} />
//         <MenuItemContent>
//           <MenuItemTitle>Switch profile</MenuItemTitle>
//           <MenuItemDescription>…</MenuItemDescription>
//         </MenuItemContent>
//       </MenuItem>
//     </MenuContent>
//   </Menu>
const useStyles = createStyles(({ colors }) => ({
  trigger: { minWidth: control.default, minHeight: control.default, alignItems: "center", justifyContent: "center", borderRadius: radius.full },
  triggerPressed: { opacity: 0.7 },
  scrim: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: withAlpha(colors.foreground, 0.28) },
  content: {
    position: "absolute",
    paddingHorizontal: space[2],
    paddingVertical: space[2.5],
    gap: space[0.5],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.card,
    boxShadow: `0px 12px 32px ${withAlpha(colors.foreground, 0.28)}`,
  },
  header: { flexDirection: "row", alignItems: "center", gap: space[3], paddingHorizontal: space[2.5], paddingTop: space[1.5], paddingBottom: space[2.5] },
  separator: { height: 1, marginHorizontal: space[1.5], backgroundColor: colors.border },
  item: { flexDirection: "row", alignItems: "center", gap: space[3.5], minHeight: 56, paddingHorizontal: space[2.5], paddingVertical: space[1], borderRadius: radius.lg },
  itemPressed: { backgroundColor: colors.muted },
  itemContent: { flex: 1, minWidth: 0 },
}));

// Where the card goes: under the trigger, its right edges lined up.
type Place = { right: number; top: number };
type MenuState = { close: () => void; open: (place: Place) => void; place: Place | null };

const MenuContext = createContext<MenuState | null>(null);

function useMenu(): MenuState {
  const menu = useContext(MenuContext);
  if (!menu) throw new Error("A menu's part outside <Menu>");
  return menu;
}

export function Menu({ children }: { children: ReactNode }) {
  const [place, setPlace] = useState<Place | null>(null);
  return <MenuContext value={{ close: () => setPlace(null), open: setPlace, place }}>{children}</MenuContext>;
}

function useTrigger() {
  const { open, place } = useMenu();
  const { width: screenWidth } = useWindowDimensions();
  const ref = useRef<ComponentRef<typeof View>>(null);
  return {
    accessibilityState: { expanded: place !== null },
    onPress: () => ref.current?.measureInWindow((x, y, width, height) => open({ right: screenWidth - x - width, top: y + height + space[1.5] })),
    ref,
  };
}

// A button that opens the menu, looking like any other.
export function MenuButton(props: Omit<ButtonProps, "onPress">) {
  return <Button {...useTrigger()} {...props} />;
}

// Anything else that does, like a picture.
export function MenuTrigger({ children, ...props }: Omit<PressableProps, "children" | "onPress" | "style"> & { accessibilityLabel: string; children: ReactNode }) {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      {...useTrigger()}
      style={({ pressed }) => [styles.trigger, pressed && styles.triggerPressed]}
      {...props}
    >
      {children}
    </Pressable>
  );
}

export function MenuContent({ children, closeLabel }: { children: ReactNode; closeLabel: string }) {
  const styles = useStyles();
  const { close, place } = useMenu();
  const isTablet = useIsTablet();
  return (
    <Modal animationType="fade" navigationBarTranslucent onRequestClose={close} statusBarTranslucent transparent visible={place !== null}>
      <Pressable accessibilityLabel={closeLabel} accessibilityRole="button" onPress={close} style={styles.scrim} />
      <View accessibilityRole="menu" style={[styles.content, place, { width: isTablet ? 300 : 270 }]}>
        {children}
      </View>
    </Modal>
  );
}

// Over the items: whose menu it is.
export function MenuHeader({ style, ...props }: ViewProps) {
  return <View style={[useStyles().header, style]} {...props} />;
}

export function MenuSeparator() {
  return <View style={useStyles().separator} />;
}

export function MenuItem({ children, onPress }: { children: ReactNode; onPress: () => void }) {
  const styles = useStyles();
  const { close } = useMenu();
  return (
    <Pressable
      accessibilityRole="menuitem"
      onPress={() => {
        close();
        onPress();
      }}
      style={({ pressed }) => [styles.item, pressed && styles.itemPressed]}
    >
      {children}
    </Pressable>
  );
}

export function MenuItemContent({ style, ...props }: ViewProps) {
  return <View style={[useStyles().itemContent, style]} {...props} />;
}

const TITLE = { fontSize: 16, lineHeight: 22, fontWeight: fontWeight.semibold } as const;

export function MenuItemTitle(props: Omit<TextProps, "variant" | "weight">) {
  return (
    <TextStyleProvider value={TITLE}>
      <Text numberOfLines={1} {...props} />
    </TextStyleProvider>
  );
}

export function MenuItemDescription(props: Omit<TextProps, "variant">) {
  return <Text variant="caption" {...props} />;
}
