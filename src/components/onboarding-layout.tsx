import { Users } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Outlet } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { PaperBackdrop } from "@/components/ui/paper-backdrop";
import { useProfilesStateQuery } from "@/lib/profiles-queries";

// Onboarding and the launcher: one thing in the middle of the app frame, on
// squared paper (no page panel, toolbar or status bar). Scrolls itself if the
// window is too short. Inside a profile it offers Switch profile below
// (SLJ-57): onboarding has no sidebar, whose menu is where it lives otherwise.
// The launcher has nothing to switch from.
export const OnboardingLayout = () => {
  const { t } = useTranslation();
  const { data: profilesState } = useProfilesStateQuery();

  return (
    <PaperBackdrop>
      <div className="relative flex min-h-full flex-col items-center justify-center gap-3 p-5">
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
      </div>
    </PaperBackdrop>
  );
};
