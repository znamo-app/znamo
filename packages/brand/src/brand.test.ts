import { describe, expect, it } from "vitest";

import { themeCss } from "./css";
import { nativeTheme } from "./native-color";
import { darkColors, lightColors } from "./phone";
import { type ColorName, darkTheme, lightTheme, type Theme } from "./theme";

// WCAG's contrast ratio between two `#rrggbb` colours.
function contrast(foreground: string, background: string): number {
  const luminance = (hex: string) => {
    const [r, g, b] = [1, 3, 5]
      .map((at) => Number.parseInt(hex.slice(at, at + 2), 16) / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [lighter, darker] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

describe("the desktop's CSS", () => {
  // `npm run brand` is this test with `-u`: it writes the file.
  it("is written from theme.ts (if this fails, run `npm run brand`)", async () => {
    await expect(themeCss()).toMatchFileSnapshot("./theme.css");
  });
});

describe("text on the desktop's surfaces", () => {
  it.each([
    ["foreground", "page"],
    ["mutedForeground", "page"],
    ["mutedForeground", "pageMuted"],
    ["sidebarForeground", "sidebar"],
    ["sidebarForeground", "sidebarAccent"],
    ["mutedForeground", "sidebar"],
  ] as const)("%s can be read on %s (WCAG AA)", (text, surface) => {
    for (const colors of [lightTheme, { ...lightTheme, ...darkTheme }]) expect(contrast(colors[text], colors[surface])).toBeGreaterThanOrEqual(4.5);
  });
});

describe("the phone's colours", () => {
  it.each([
    ["light", lightColors],
    ["dark", darkColors],
  ])("are all ones React Native reads (%s)", (_, colors) => {
    expect(Object.keys(colors)).toEqual(Object.keys(lightTheme));
    for (const color of Object.values(colors)) expect(color).toMatch(/^(#[0-9a-f]{6}|rgba\(\d+, \d+, \d+, [\d.]+\))$/);
  });

  it("turns each way of writing a colour into one", () => {
    const theme: Theme = { ...lightTheme, border: "rgb(241 236 226 / 12%)", destructive: "oklch(0.577 0.245 27.325)", picked: "var(--brand-apricot)" };
    expect(nativeTheme(theme)).toMatchObject({ border: "rgba(241, 236, 226, 0.12)", destructive: "#e7000b", picked: "#e5955a" });
  });

  it("refuses a colour it can't read", () => {
    expect(() => nativeTheme({ ...lightTheme, border: "red" })).toThrow("red");
    expect(() => nativeTheme({ ...lightTheme, border: "var(--missing)" })).toThrow("--missing");
  });

  const textOn: [ColorName, ColorName][] = [
    ["foreground", "background"],
    ["foreground", "page"],
    ["cardForeground", "card"],
    ["mutedForeground", "card"],
    ["mutedForeground", "page"],
    ["primaryForeground", "primary"],
    ["secondaryForeground", "secondary"],
  ];
  it.each(textOn)("%s can be read on %s (WCAG AA)", (text, surface) => {
    for (const colors of [lightColors, darkColors]) expect(contrast(colors[text], colors[surface])).toBeGreaterThanOrEqual(4.5);
  });
});
