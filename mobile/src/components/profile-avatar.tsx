import { defaultAvatarColor, initialsColor, nameInitials, type Persona } from "@znamo/profile/avatar";

import { Avatar, AvatarFigure, AvatarInitials, AvatarPicture, type AvatarProps } from "@/components/ui/avatar";
import { getCharacter } from "@/lib/personas";

// `picture`: the address of the person's own picture, also kept while a
// character is picked, so they can go back to it.
export type ProfileLook = { avatarColor: string | null; id: string; name: string; persona: Persona | null; picture: string | null };

// How a profile looks: its character, the person's own picture, or the initials
// of its name.
export function ProfileAvatar({ profile, size }: { profile: ProfileLook; size?: AvatarProps["size"] }) {
  const character = getCharacter(profile.persona);
  const color = profile.avatarColor ?? defaultAvatarColor({ persona: profile.persona, profileId: profile.id });
  if (profile.persona === "picture" && profile.picture) {
    return (
      <Avatar size={size}>
        <AvatarPicture uri={profile.picture} />
      </Avatar>
    );
  }
  return (
    <Avatar color={color} size={size}>
      {character ? <AvatarFigure source={character.image} /> : <AvatarInitials color={initialsColor(color)}>{nameInitials(profile.name)}</AvatarInitials>}
    </Avatar>
  );
}
