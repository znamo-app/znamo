import type { ImageSourcePropType } from "react-native";

import { type AvatarColorId, AVATAR_COLORS as COLORS, type CharacterId, CHARACTERS, type Persona } from "@znamo/profile/avatar";

import bun from "../../assets/avatars/bun.webp";
import buns from "../../assets/avatars/buns.webp";
import cat from "../../assets/avatars/cat.webp";
import curls from "../../assets/avatars/curls.webp";
import glasses from "../../assets/avatars/glasses.webp";
import monster from "../../assets/avatars/monster.webp";
import robot from "../../assets/avatars/robot.webp";

// The phone's drawings and words for the shared avatars (@znamo/profile). The
// drawings are the desktop's (src/assets/avatars/), 400px wide:
//   cwebp -q 82 -alpha_q 90 -resize 400 0 bun.png -o bun.webp

const COLOR_LABELS: Record<AvatarColorId, string> = {
  apricot: "mobile.onboarding.colors.apricot",
  cornflower: "mobile.onboarding.colors.cornflower",
  paper: "mobile.onboarding.colors.paper",
  sage: "mobile.onboarding.colors.sage",
};

export const AVATAR_COLORS = COLORS.map(({ hex, id }) => ({ hex: hex as string, labelKey: COLOR_LABELS[id] }));

const DRAWINGS: Record<CharacterId, { image: ImageSourcePropType; labelKey: string }> = {
  "course-bot": { image: robot, labelKey: "mobile.onboarding.characters.robot" },
  "course-boy": { image: glasses, labelKey: "mobile.onboarding.characters.glasses" },
  "course-buns": { image: buns, labelKey: "mobile.onboarding.characters.longHair" },
  "course-cat": { image: cat, labelKey: "mobile.onboarding.characters.cat" },
  "course-curls": { image: curls, labelKey: "mobile.onboarding.characters.curls" },
  "course-girl": { image: bun, labelKey: "mobile.onboarding.characters.bun" },
  "course-monster": { image: monster, labelKey: "mobile.onboarding.characters.monster" },
};

export const PERSONAS = CHARACTERS.map(({ id }) => ({ id, ...DRAWINGS[id] }));

// Undefined for the initials, a picture (the phone has none yet) and none picked.
export function getCharacter(persona: Persona | null) {
  return PERSONAS.find(({ id }) => id === persona);
}
