import { router } from "expo-router";
import LogOut from "lucide-react-native/icons/log-out";
import UserRound from "lucide-react-native/icons/user-round";
import UsersRound from "lucide-react-native/icons/users-round";
import { useTranslation } from "react-i18next";

import { ProfileAvatar } from "@/components/profile-avatar";
import { Icon } from "@/components/ui/icon";
import { Menu, MenuContent, MenuHeader, MenuItem, MenuItemContent, MenuItemDescription, MenuItemTitle, MenuSeparator, MenuTrigger } from "@/components/ui/menu";
import { useProfile } from "@/lib/profile";
import { logOut, switchProfile } from "@/lib/switch-profile";

// The person's avatar at the top of every tab, and the menu it opens.
export function ProfileMenu() {
  const { t } = useTranslation();
  const profile = useProfile();
  if (!profile) return null;
  return (
    <Menu>
      <MenuTrigger accessibilityLabel={t("mobile.profile.menu")}>
        <ProfileAvatar profile={profile} />
      </MenuTrigger>
      <MenuContent closeLabel={t("mobile.profile.closeMenu")}>
        <MenuHeader>
          <ProfileAvatar profile={profile} />
          <MenuItemContent>
            <MenuItemTitle>{profile.name}</MenuItemTitle>
            <MenuItemDescription>{t(`mobile.onboarding.${profile.role}`)}</MenuItemDescription>
          </MenuItemContent>
        </MenuHeader>
        <MenuSeparator />
        <MenuItem onPress={() => router.push("/profile")}>
          <Icon as={UserRound} />
          <MenuItemContent>
            <MenuItemTitle>{t("mobile.profile.edit")}</MenuItemTitle>
          </MenuItemContent>
        </MenuItem>
        <MenuItem onPress={switchProfile}>
          <Icon as={UsersRound} />
          <MenuItemContent>
            <MenuItemTitle>{t("mobile.profile.switch")}</MenuItemTitle>
          </MenuItemContent>
        </MenuItem>
        <MenuSeparator />
        <MenuItem onPress={logOut}>
          <Icon as={LogOut} />
          <MenuItemContent>
            <MenuItemTitle>{t("mobile.profile.logOut")}</MenuItemTitle>
            <MenuItemDescription>{t("mobile.profile.logOutHint")}</MenuItemDescription>
          </MenuItemContent>
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
