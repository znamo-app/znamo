import { checkProfileName, MAX_PROFILE_NAME_LENGTH } from "@znamo/profile/profile";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Input, type InputProps } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { space } from "@/theme/theme";

// The profile's name, for setting one up and for changing it.
export function ProfileNameField({ value, ...props }: InputProps & { value: string }) {
  const { t } = useTranslation();
  const check = checkProfileName(value);
  return (
    <View style={{ gap: space[2] }}>
      <Text weight="semibold">{t("mobile.onboarding.nameLabel")}</Text>
      <Input
        accessibilityLabel={t("mobile.onboarding.nameLabel")}
        autoComplete="off"
        autoCorrect={false}
        placeholder={t("mobile.onboarding.namePlaceholder")}
        value={value}
        {...props}
      />
      {!check.ok && check.problem === "tooLong" && (
        <Text tone="destructive" variant="caption">
          {t("mobile.onboarding.nameTooLong", { max: MAX_PROFILE_NAME_LENGTH })}
        </Text>
      )}
      <Text variant="caption">{t("mobile.onboarding.nameHint")}</Text>
    </View>
  );
}
