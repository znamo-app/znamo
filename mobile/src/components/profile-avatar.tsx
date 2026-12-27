import { defaultAvatarColor, initialsColor, nameInitials, type Persona } from "@znamo/profile/avatar";

import { Avatar, AvatarFigure, AvatarInitials } from "@/components/ui/avatar";
import { getCharacter } from "@/lib/personas";

export type ProfileLook = { avatarColor: string | null; id: string; name: string; persona: Persona | null };

// How a profile looks: its character, or the initials of its name.
export function ProfileAvatar({ profile, size }: { profile: ProfileLook; size?: "default" | "lg" | "xl" }) {
  const character = getCharacter(profile.persona);
  const color = profile.avatarColor ?? defaultAvatarColor({ persona: profile.persona, profileId: profile.id });
  return (
    <Avatar color={color} size={size}>
      {character ? <AvatarFigure source={character.image} /> : <AvatarInitials color={initialsColor(color)}>{nameInitials(profile.name)}</AvatarInitials>}
    </Avatar>
  );
}
