import { palette } from "./palette";

// How a channel without pictures of its own looks: one of the logo's four
// shapes in its colour, on another of the brand's colours. Picked by the
// channel's id, so it varies between channels and is the same on every device.

export type LogoShape = "circle" | "triangle" | "square" | "ring";
export type ChannelLook = { background: string; color: string; shape: LogoShape };

const { apricot, cornflower, forest, paper, sage } = palette;

export const CHANNEL_LOOKS: readonly ChannelLook[] = [
  { background: forest, color: sage, shape: "circle" },
  { background: sage, color: apricot, shape: "triangle" },
  { background: apricot, color: cornflower, shape: "square" },
  { background: cornflower, color: paper, shape: "ring" },
];

export function channelLook(channelId: string): ChannelLook {
  const sum = [...channelId].reduce((total, character) => total + character.charCodeAt(0), 0);
  return CHANNEL_LOOKS[sum % CHANNEL_LOOKS.length];
}
