import { useFonts } from "expo-font";

import inter from "../../assets/fonts/inter/Inter.ttf";
import manrope from "../../assets/fonts/manrope/Manrope.ttf";

// The desktop's fonts: Inter for text, Manrope for headings and the name in
// the logo. Each file is a variable font and declares no weight here, so a
// style's `fontWeight` picks the weight (expo-font does this on Android 10
// and later, the oldest the app runs on).
export const fontFamily = {
  sans: "Inter",
  heading: "Manrope",
} as const;

// Whether text can be drawn: once the fonts are in, or if they can't be read
// (then the phone's own font shows, which beats an empty app).
export function useAppFonts(): boolean {
  const [loaded, error] = useFonts([
    { fontFamily: fontFamily.sans, fontDefinitions: [{ path: inter }] },
    { fontFamily: fontFamily.heading, fontDefinitions: [{ path: manrope }] },
  ]);
  return loaded || error !== null;
}
