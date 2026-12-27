import { defaultAvatarColor } from "@znamo/profile/avatar";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { ProfileAvatar, type ProfileLook } from "@/components/profile-avatar";
import { RadioRing, RadioRow, RadioSwatch } from "@/components/ui/radio-swatch";
import { Text } from "@/components/ui/text";
import { AVATAR_COLORS, PERSONAS } from "@/lib/personas";
import { space } from "@/theme/theme";

const OPTIONS = [...PERSONAS.map(({ id, labelKey }) => ({ id, labelKey })), { id: "initials", labelKey: "mobile.onboarding.useInitials" }] as const;

// The characters and the initials, four to a row, and the colour behind them.
// Each shows on its own colour until another is picked.
export function AvatarPicker({ label, onChange, value }: { label: string; onChange: (value: ProfileLook) => void; value: ProfileLook }) {
  const { t } = useTranslation();
  const persona = value.persona ?? "initials";
  const color = value.avatarColor ?? defaultAvatarColor({ persona, profileId: value.id });
  return (
    <View style={{ gap: space[4] }}>
      <RadioRow accessibilityLabel={label} style={{ gap: 0, rowGap: space[2] }}>
        {OPTIONS.map(({ id, labelKey }) => (
          <View key={id} style={{ width: "25%", alignItems: "center" }}>
            <RadioRing accessibilityLabel={t(labelKey)} checked={id === persona} onPress={() => onChange({ ...value, persona: id })}>
              <ProfileAvatar profile={{ ...value, persona: id }} size="lg" />
            </RadioRing>
          </View>
        ))}
      </RadioRow>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
        <Text style={{ flex: 1 }} weight="semibold">
          {t("mobile.onboarding.background")}
        </Text>
        <RadioRow accessibilityLabel={t("mobile.onboarding.background")} style={{ gap: space[1] }}>
          {AVATAR_COLORS.map(({ hex, labelKey }) => (
            <RadioSwatch accessibilityLabel={t(labelKey)} checked={hex === color} color={hex} key={hex} onPress={() => onChange({ ...value, avatarColor: hex })} />
          ))}
        </RadioRow>
      </View>
    </View>
  );
}
