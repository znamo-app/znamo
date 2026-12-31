import { expect, it } from "vitest";

import { CHANNEL_LOOKS, channelLook } from "./channel-look";

it("gives a channel the same look every time, and others different ones", () => {
  expect(channelLook("aaaa")).toBe(channelLook("aaaa"));
  expect(new Set(["a", "b", "c", "d"].map(channelLook))).toEqual(new Set(CHANNEL_LOOKS));
});
