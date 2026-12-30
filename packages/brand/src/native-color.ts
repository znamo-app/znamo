import { cssName } from "./css";
import type { Theme } from "./theme";

// OKLCH → sRGB (Björn Ottosson's OKLab matrices), clamped to the gamut.
function oklchToRgb(l: number, c: number, hDegrees: number): number[] {
  const h = (hDegrees * Math.PI) / 180;
  const a = c * Math.cos(h);
  const b = c * Math.sin(h);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ].map((x) => {
    const v = x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
    return Math.round(Math.min(1, Math.max(0, v)) * 255);
  });
}

const hex = (rgb: number[]) => `#${rgb.map((v) => v.toString(16).padStart(2, "0")).join("")}`;

// A theme's colour as React Native reads it, which knows neither `oklch()` nor
// `var()`: `#rrggbb`, or `rgba()` when it's see-through.
function nativeColor(value: string, theme: Theme): string {
  const reference = /^var\((--[a-z0-9-]+)\)$/.exec(value);
  if (reference) {
    const target = Object.entries(theme).find(([name]) => cssName(name) === reference[1]);
    if (!target) throw new Error(`${value}: the theme has no such colour`);
    return nativeColor(target[1], theme);
  }
  if (/^#[0-9a-f]{6}$/.test(value)) return value;
  const rgb = /^rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)%\)$/.exec(value);
  if (rgb) return `rgba(${rgb.slice(1, 4).join(", ")}, ${Number(rgb[4]) / 100})`;
  const oklch = /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)$/.exec(value);
  if (oklch) return hex(oklchToRgb(Number(oklch[1]), Number(oklch[2]), Number(oklch[3])));
  throw new Error(`${value} is in a form the phone can't read: use #rrggbb, oklch(L C H), rgb(R G B / A%) or var(--name)`);
}

export function nativeTheme(theme: Theme): Theme {
  return Object.fromEntries(Object.entries(theme).map(([name, value]) => [name, nativeColor(value, theme)])) as Theme;
}
