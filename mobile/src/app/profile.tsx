import { checkProfileName } from "@znamo/profile/profile";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AvatarPicker } from "@/components/avatar-picker";
import { ProfileAvatar } from "@/components/profile-avatar";
import { ProfileNameField } from "@/components/profile-name-field";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader, ScreenHeaderContent, ScreenHeaderLeave, ScreenHeaderTitle } from "@/components/ui/screen-header";
import { forgetPickedPictures } from "@/lib/avatar-picture";
import { type Profile, updateProfile, useProfile } from "@/lib/profile";

export default function ProfileScreen() {
  const profile = useProfile();
  return profile && <EditProfile profile={profile} />;
}

// Changing the name and the avatar. Nothing is saved until Save.
function EditProfile({ profile }: { profile: Profile }) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState(profile);
  const [error, setError] = useState<string | null>(null);
  const check = checkProfileName(draft.name);

  function save() {
    if (!check.ok) return;
    try {
      updateProfile({ ...draft, name: check.name });
      forgetPickedPictures();
      router.back();
    } catch (failure) {
      setError((failure as Error).message);
    }
  }

  return (
    <Screen
      footer={
        <Button disabled={!check.ok} onPress={save} size="lg" style={{ flex: 1 }}>
          {t("mobile.profile.save")}
        </Button>
      }
      header={
        <ScreenHeader>
          <ScreenHeaderLeave label={t("mobile.onboarding.back")} onPress={() => router.back()} to="back" />
          <ScreenHeaderContent>
            <ScreenHeaderTitle>{t("mobile.profile.edit")}</ScreenHeaderTitle>
          </ScreenHeaderContent>
        </ScreenHeader>
      }
    >
      <View style={{ alignItems: "center" }}>
        <ProfileAvatar profile={draft} size="2xl" />
      </View>
      {error && <Alert variant="destructive">{t("mobile.onboarding.failed", { message: error })}</Alert>}
      <Card>
        <ProfileNameField onChangeText={(name) => setDraft({ ...draft, name })} value={draft.name} />
      </Card>
      <Card>
        <AvatarPicker label={t("mobile.profile.avatar")} onChange={(look) => setDraft({ ...draft, ...look })} value={draft} />
      </Card>
    </Screen>
  );
}
