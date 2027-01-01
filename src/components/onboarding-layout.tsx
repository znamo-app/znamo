import { Users } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Outlet } from "react-router-dom";

import { StartScreen } from "@/components/profile/start-screen";
import { Button } from "@/components/ui/button";
import { useProfilesStateQuery } from "@/lib/profiles-queries";

// Onboarding and the launcher: one thing in the middle of the app frame, on
// squared paper (no page panel, toolbar or status bar). Inside a profile it offers Switch profile below
// (SLJ-57): onboarding has no sidebar, whose menu is where it lives otherwise.
// The launcher has nothing to switch from.
export const OnboardingLayout = () => {
  const { t } = useTranslation();
  const { data: profilesState } = useProfilesStateQuery();

  return (
    <StartScreen>
      <Outlet />
      {profilesState?.active && (
        <Button
          data-testid="onboarding-switch-profile"
          onClick={() => void window.profiles.switchProfile()}
          variant="ghost"
        >
          <Users aria-hidden="true" />
          {t("menu.switchProfile")}
        </Button>
      )}
    </StartScreen>
  );
};
