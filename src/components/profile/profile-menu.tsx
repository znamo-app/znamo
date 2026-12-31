import { ArrowLeftRight, ChevronDown, Info, Pencil, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import { AboutDialog } from "@/components/about-dialog";
import { PersonaAvatar } from "@/components/persona-avatar";
import { EditProfileDialog } from "@/components/profile/edit-profile-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuHeader,
  DropdownMenuHeaderContent,
  DropdownMenuHeaderDescription,
  DropdownMenuHeaderTitle,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenuButton } from "@/components/ui/sidebar";
import { useProfilesStateQuery } from "@/lib/profiles-queries";
import { useAppState } from "@/lib/use-app-state";
import { useMyAvatar } from "@/lib/use-my-avatar";

// Whose profile this is (SLJ-57), at the bottom of the sidebar, and the menu it
// opens (SLJ-283). The name is as typed, and in full in the menu. No Log out:
// Znamo has no accounts.
export function ProfileMenu() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { avatar } = useMyAvatar();
  const { role } = useAppState();
  const { data: profiles } = useProfilesStateQuery();
  const [dialog, setDialog] = useState<"about" | "edit" | null>(null);
  const name = profiles?.active?.name;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<SidebarMenuButton className="min-w-0 flex-1" data-testid="app-menu" size="lg" title={name} />}
        >
          <PersonaAvatar avatar={avatar} size="sm" />
          <span className="truncate" data-testid="sidebar-profile-name">
            {name}
          </span>
          <ChevronDown aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-60" side="top">
          <DropdownMenuHeader>
            <PersonaAvatar avatar={avatar} />
            <DropdownMenuHeaderContent>
              <DropdownMenuHeaderTitle>{name}</DropdownMenuHeaderTitle>
              {role && <DropdownMenuHeaderDescription>{t(`roles.${role}`)}</DropdownMenuHeaderDescription>}
            </DropdownMenuHeaderContent>
          </DropdownMenuHeader>
          <DropdownMenuSeparator />
          <DropdownMenuItem data-testid="menu-edit-profile" onClick={() => setDialog("edit")}>
            <Pencil aria-hidden="true" />
            {t("menu.editProfile")}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => navigate("/settings")}>
            <SlidersHorizontal aria-hidden="true" />
            {t("menu.settings")}
          </DropdownMenuItem>
          {/* Back to the profile picker (SLJ-57). */}
          <DropdownMenuItem data-testid="switch-profile" onClick={() => void window.profiles.switchProfile()}>
            <ArrowLeftRight aria-hidden="true" />
            {t("menu.switchProfile")}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem data-testid="menu-about" onClick={() => setDialog("about")}>
            <Info aria-hidden="true" />
            {t("menu.about")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <EditProfileDialog onOpenChange={(open) => !open && setDialog(null)} open={dialog === "edit"} />
      <AboutDialog onOpenChange={(open) => !open && setDialog(null)} open={dialog === "about"} />
    </>
  );
}
