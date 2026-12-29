import { Redirect, router } from "expo-router";
import { useTranslation } from "react-i18next";

import { AvatarPicker } from "@/components/avatar-picker";
import { OnboardingStep } from "@/components/onboarding-step";
import { ProfileAvatar } from "@/components/profile-avatar";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { useOnboardingDraft } from "@/lib/onboarding";

export default function AvatarScreen() {
  const { t } = useTranslation();
  const { draft, setDraft } = useOnboardingDraft();
  if (!draft) return <Redirect href="/onboarding" />;

  return (
    <OnboardingStep
      description={t("mobile.onboarding.avatarDescription")}
      footer={
        <Button onPress={() => router.push("/onboarding/role")} size="lg" style={{ flex: 1 }}>
          {t("mobile.onboarding.next")}
        </Button>
      }
      media={
        <>
          <ProfileAvatar profile={draft} size="2xl" />
          <Text accessibilityRole="none" numberOfLines={1} variant="heading">
            {draft.name}
          </Text>
        </>
      }
      step={2}
      title={t("mobile.onboarding.avatarTitle")}
    >
      <AvatarPicker label={t("mobile.onboarding.avatarTitle")} onChange={setDraft} value={draft} />
    </OnboardingStep>
  );
}
