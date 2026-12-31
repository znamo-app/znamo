import type { ComponentProps } from "react";

import { Avatar, AvatarInitials, AvatarPicture } from "@/components/ui/avatar";
import { programAssetUrl } from "@/lib/program-queries";
import { channelLook } from "@znamo/brand/channel-look";
import { splitCharacters } from "@znamo/course/characters";
import { initialsColor } from "@znamo/profile/avatar";

// A channel's picture, or its name's first letter on one of the brand's
// colors, the same one each time and on the phone too.
export function ChannelAvatar({
  channel,
  ...props
}: Pick<ComponentProps<typeof Avatar>, "className" | "size"> & {
  channel: { id: string; logo: string | null; title: string };
}) {
  if (channel.logo) {
    return (
      <Avatar {...props}>
        <AvatarPicture src={programAssetUrl(channel.id, channel.logo)} />
      </Avatar>
    );
  }

  const color = channelLook(channel.id).color;
  return (
    <Avatar color={color} outlined {...props}>
      <AvatarInitials style={{ color: initialsColor(color) }}>
        {(splitCharacters(channel.title.trim())[0] ?? "?").toUpperCase()}
      </AvatarInitials>
    </Avatar>
  );
}
