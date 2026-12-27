import { Stack } from "expo-router";

import { OnboardingDraft } from "@/lib/onboarding";

// The first start (SLJ-272): a name, an avatar and a role, shown until the
// phone has a profile (the root layout's guard).
export default function OnboardingLayout() {
  return (
    <OnboardingDraft>
      <Stack screenOptions={{ headerShown: false }} />
    </OnboardingDraft>
  );
}
