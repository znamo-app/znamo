import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { checkProfileName } from "@znamo/profile/profile";

import { OnboardingStep } from "@/components/onboarding-step";
import { ProfileNameField } from "@/components/profile-name-field";
import { Button } from "@/components/ui/button";
import { Logo, Wordmark } from "@/components/ui/logo";
import { useOnboardingDraft } from "@/lib/onboarding";
import { usePendingLink } from "@/lib/pending-link";
import { newProfileId } from "@/lib/profile";
import { space } from "@/theme/theme";

export default function WelcomeScreen() {
  const { t } = useTranslation();
  const { draft, setDraft } = useOnboardingDraft();
  const [input, setInput] = useState(draft?.name ?? "");
  const check = checkProfileName(input);
  // Came by tapping a course's link: it opens after the last step.
  const fromLink = usePendingLink().code !== null;

  function next() {
    if (!check.ok) return;
    // Back here with the same name: the avatar's choices stay as they were.
    if (check.name !== draft?.name) {
      setDraft({ avatarColor: draft?.avatarColor ?? null, id: newProfileId(check.name), name: check.name, persona: draft?.persona ?? null, picture: draft?.picture ?? null });
    }
    router.push("/onboarding/avatar");
  }

  return (
    <OnboardingStep
      description={t(fromLink ? "mobile.onboarding.welcomeForCourse" : "mobile.onboarding.welcomeDescription")}
      footer={
        <Button disabled={!check.ok} onPress={next} size="lg" style={{ flex: 1 }}>
          {t("mobile.onboarding.next")}
        </Button>
      }
      media={
        <View style={{ flexDirection: "row", alignItems: "center", gap: space[4] }}>
          <Logo size="lg" variant="shapes" />
          <Wordmark />
        </View>
      }
      step={1}
      title={t("mobile.onboarding.welcomeTitle")}
    >
      <ProfileNameField onChangeText={setInput} onSubmitEditing={next} returnKeyType="next" value={input} />
    </OnboardingStep>
  );
}
