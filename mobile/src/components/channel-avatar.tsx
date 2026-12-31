import { defaultAvatarColor, initialsColor } from "@znamo/profile/avatar";
import { splitCharacters } from "@znamo/course/characters";

import { Avatar, AvatarInitials, type AvatarProps } from "@/components/ui/avatar";
import { PictureFill } from "@/components/ui/picture";

type ChannelAvatarProps = Pick<AvatarProps, "size"> & { channel: { id: string; imageUri: string | null; title: string } };

// A channel's picture, or its name's first letter on one of the brand's
// colours, the same each time.
export function ChannelAvatar({ channel, size }: ChannelAvatarProps) {
  if (channel.imageUri) {
    return (
      <Avatar size={size}>
        <PictureFill uri={channel.imageUri} />
      </Avatar>
    );
  }
  const color = defaultAvatarColor({ persona: "initials", profileId: channel.id });
  return (
    <Avatar color={color} size={size}>
      <AvatarInitials color={initialsColor(color)}>{(splitCharacters(channel.title.trim())[0] ?? "?").toUpperCase()}</AvatarInitials>
    </Avatar>
  );
}
