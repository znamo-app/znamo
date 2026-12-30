import { router } from "expo-router";
import Plus from "lucide-react-native/icons/plus";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { ProfileAvatar } from "@/components/profile-avatar";
import { Alert } from "@/components/ui/alert";
import { Avatar } from "@/components/ui/avatar";
import { AvatarTile, AvatarTileDescription, AvatarTileGrid, AvatarTileTitle } from "@/components/ui/avatar-tile";
import { Icon } from "@/components/ui/icon";
import { Screen } from "@/components/ui/screen";
import { Text } from "@/components/ui/text";
import { openProfile, useProfiles } from "@/lib/profile";
import { space, useIsTablet } from "@/theme/theme";

// "Who's learning?": after Log out or Switch profile, until someone is picked.
// The root layout shows it while no profile is open but there are some.
export default function ProfilesScreen() {
  const { t } = useTranslation();
  const profiles = useProfiles();
  const [error, setError] = useState<string | null>(null);
  const size = useIsTablet() ? "2xl" : "xl";

  function open(id: string) {
    try {
      openProfile(id);
    } catch (failure) {
      setError((failure as Error).message);
    }
  }

  return (
    <Screen align="center" surface="squared">
      <View style={{ gap: space[1.5], paddingBottom: space[6] }}>
        <Text style={{ textAlign: "center" }} variant="title">
          {t("mobile.profile.chooseTitle")}
        </Text>
        <Text style={{ textAlign: "center" }} tone="muted">
          {t("mobile.profile.chooseDescription")}
        </Text>
      </View>
      {error && <Alert variant="destructive">{t("mobile.profile.openFailed", { message: error })}</Alert>}
      <AvatarTileGrid>
        {[
          ...profiles.map((profile) => (
            <AvatarTile key={profile.id} onPress={() => open(profile.id)}>
              <ProfileAvatar profile={profile} size={size} />
              <AvatarTileTitle>{profile.name}</AvatarTileTitle>
              <AvatarTileDescription>{t(`mobile.onboarding.${profile.role}`)}</AvatarTileDescription>
            </AvatarTile>
          )),
          <AvatarTile key="new" onPress={() => router.push("/onboarding")}>
            <Avatar size={size} variant="empty">
              <Icon as={Plus} size="xl" />
            </Avatar>
            <AvatarTileTitle>{t("mobile.profile.new")}</AvatarTileTitle>
            <AvatarTileDescription>{t("mobile.profile.newHint")}</AvatarTileDescription>
          </AvatarTile>,
        ]}
      </AvatarTileGrid>
    </Screen>
  );
}
