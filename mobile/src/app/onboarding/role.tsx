import { Redirect } from "expo-router";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import GraduationCap from "lucide-react-native/icons/graduation-cap";
import PencilLine from "lucide-react-native/icons/pencil-line";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import type { UserRole } from "@znamo/profile/profile";

import { OnboardingStep } from "@/components/onboarding-step";
import { ProfileAvatar } from "@/components/profile-avatar";
import { ActionCard, ActionCardContent, ActionCardDescription, ActionCardIcon, ActionCardTitle } from "@/components/ui/action-card";
import { Alert } from "@/components/ui/alert";
import { Icon } from "@/components/ui/icon";
import { forgetPickedPictures } from "@/lib/avatar-picture";
import { useOnboardingDraft } from "@/lib/onboarding";
import { createProfile } from "@/lib/profile";
import { space } from "@/theme/theme";

const ROLES = [
  { color: "sage", icon: GraduationCap, role: "student" },
  { color: "cornflower", icon: PencilLine, role: "teacher" },
] as const;

export default function RoleScreen() {
  const { t } = useTranslation();
  const { draft } = useOnboardingDraft();
  const [error, setError] = useState<string | null>(null);
  if (!draft) return <Redirect href="/onboarding" />;

  // The last step: with a profile, the root layout opens the app.
  function choose(role: UserRole) {
    if (!draft) return;
    try {
      createProfile({ ...draft, persona: draft.persona ?? "initials", role });
      forgetPickedPictures();
    } catch (failure) {
      setError((failure as Error).message);
    }
  }

  return (
    <OnboardingStep media={<ProfileAvatar profile={draft} size="2xl" />} step={3} title={t("mobile.onboarding.roleTitle", { name: draft.name })}>
      <View style={{ gap: space[3] }}>
        {ROLES.map(({ color, icon, role }) => (
          <ActionCard key={role} onPress={() => choose(role)}>
            <ActionCardIcon color={color}>
              <Icon as={icon} size="lg" />
            </ActionCardIcon>
            <ActionCardContent>
              <ActionCardTitle>{t(`mobile.onboarding.${role}`)}</ActionCardTitle>
              <ActionCardDescription>{t(`mobile.onboarding.${role}Description`)}</ActionCardDescription>
            </ActionCardContent>
            <Icon as={ChevronRight} tone="muted" />
          </ActionCard>
        ))}
      </View>
      {error && <Alert variant="destructive">{t("mobile.onboarding.failed", { message: error })}</Alert>}
    </OnboardingStep>
  );
}
