import { defaultAvatarColor } from "@znamo/profile/avatar";
import ImageUp from "lucide-react-native/icons/image-up";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { ProfileAvatar, type ProfileLook } from "@/components/profile-avatar";
import { Alert } from "@/components/ui/alert";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { RadioRing, RadioRow, RadioSwatch } from "@/components/ui/radio-swatch";
import { Text } from "@/components/ui/text";
import { pickAvatarPicture } from "@/lib/avatar-picture";
import { AVATAR_COLORS, PERSONAS } from "@/lib/personas";
import { control, space } from "@/theme/theme";

const CELL = { width: "25%", alignItems: "center" } as const;

// The characters and the person's own picture, four to a row, and the colour
// behind a character. With none of them picked it's the name's initials, as
// on the desktop. Each shows on its own colour until another is picked.
export function AvatarPicker({ label, onChange, value }: { label: string; onChange: (value: ProfileLook) => void; value: ProfileLook }) {
  const { t } = useTranslation();
  const [isUnreadable, setIsUnreadable] = useState(false);
  const color = value.avatarColor ?? defaultAvatarColor({ persona: value.persona, profileId: value.id });
  const showsInitials = value.persona === null || value.persona === "initials";
  const showsPicture = value.persona === "picture";

  async function pickPicture() {
    setIsUnreadable(false);
    try {
      const picture = await pickAvatarPicture();
      if (picture) onChange({ ...value, persona: "picture", picture });
    } catch {
      setIsUnreadable(true);
    }
  }

  return (
    <View style={{ gap: space[4] }}>
      <RadioRow accessibilityLabel={label} style={{ gap: 0, rowGap: space[2] }}>
        {PERSONAS.map(({ id, labelKey }) => (
          <View key={id} style={CELL}>
            <RadioRing accessibilityLabel={t(labelKey)} checked={id === value.persona} onPress={() => onChange({ ...value, persona: id })}>
              <ProfileAvatar profile={{ ...value, persona: id }} size="lg" />
            </RadioRing>
          </View>
        ))}
        <View style={CELL}>
          {value.picture ? (
            <RadioRing accessibilityLabel={t("mobile.onboarding.yourPicture")} checked={showsPicture} onPress={() => onChange({ ...value, persona: "picture" })}>
              <ProfileAvatar profile={{ ...value, persona: "picture" }} size="lg" />
            </RadioRing>
          ) : (
            <RadioRing accessibilityLabel={t("mobile.onboarding.addPicture")} accessibilityRole="button" checked={false} onPress={pickPicture}>
              <Avatar size="lg" variant="empty">
                <Icon as={ImageUp} tone="muted" />
              </Avatar>
            </RadioRing>
          )}
        </View>
      </RadioRow>
      {isUnreadable && <Alert variant="destructive">{t("mobile.onboarding.unreadablePicture")}</Alert>}
      {/* As tall either way, so nothing moves when the choice changes. */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: space[2], minHeight: control.default }}>
        {showsPicture ? (
          <Button onPress={pickPicture} variant="secondary">
            <Icon as={ImageUp} />
            <Text>{t("mobile.onboarding.changePicture")}</Text>
          </Button>
        ) : (
          <>
            <Text style={{ flex: 1 }} weight="semibold">
              {t("mobile.onboarding.background")}
            </Text>
            <RadioRow accessibilityLabel={t("mobile.onboarding.background")} style={{ gap: space[1] }}>
              {AVATAR_COLORS.map(({ hex, labelKey }) => (
                <RadioSwatch accessibilityLabel={t(labelKey)} checked={hex === color} color={hex} key={hex} onPress={() => onChange({ ...value, avatarColor: hex })} />
              ))}
            </RadioRow>
          </>
        )}
      </View>
      {!showsInitials && (
        <Button onPress={() => onChange({ ...value, persona: "initials" })} variant="ghost">
          {t("mobile.onboarding.useInitials")}
        </Button>
      )}
    </View>
  );
}
