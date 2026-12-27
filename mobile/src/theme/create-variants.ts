import type { TextStyle } from "react-native";

import { type Theme, useTheme } from "./theme";

// The desktop's `cva` for React Native: a component's looks as named variants,
// in one place, instead of conditions in its JSX.
//
//   const useBadge = createVariants(({ colors }) => ({
//     base: { borderRadius: 99 },
//     variants: { variant: { default: {…}, outline: {…} } },
//     defaultVariants: { variant: "default" },
//   }));
//   type BadgeProps = VariantProps<typeof useBadge>;  // { variant?: "default" | "outline" }
//   <View style={useBadge({ variant })} />
//
// A later variant wins over an earlier one, and any over the base. Like
// `createStyles`, each look is built once per theme and shared.

// Covers a View's styles too, which are a part of a Text's.
type Style = TextStyle;
type Variants = Record<string, Record<string, Style>>;
type Choice<V extends Variants> = { [K in keyof V]?: keyof V[K] };

type Config<V extends Variants> = {
  base?: Style;
  variants: V;
  // Every variant needs one, so leaving a prop out is always a real look.
  defaultVariants: { [K in keyof V]: keyof V[K] };
};

export function createVariants<V extends Variants>(build: (theme: Theme) => Config<V>) {
  const configs = new Map<Theme["scheme"], Config<V>>();
  const looks = new Map<string, Style>();

  function look(theme: Theme, choice: Choice<V>): Style {
    let config = configs.get(theme.scheme);
    if (!config) {
      config = build(theme);
      configs.set(theme.scheme, config);
    }
    const { base, variants, defaultVariants } = config;
    const options = Object.keys(variants).map((name) => [name, String(choice[name] ?? defaultVariants[name])] as const);
    const key = [theme.scheme, ...options.map(([, option]) => option)].join("|");
    let style = looks.get(key);
    if (!style) {
      style = Object.assign({}, base, ...options.map(([name, option]) => variants[name][option])) as Style;
      looks.set(key, style);
    }
    return style;
  }

  return function useVariants(choice: Choice<V> = {}): Style {
    const theme = useTheme();
    return look(theme, choice);
  };
}

// The variant props of a component, from its `createVariants` hook.
export type VariantProps<H extends (choice: never) => unknown> = NonNullable<Parameters<H>[0]>;
