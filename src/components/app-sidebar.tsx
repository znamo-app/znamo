import { BookOpen, Home, Library, Radio } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

import { AppSidebarActivity } from "@/components/activity/app-sidebar-activity";
import { AppSidebarApprovals } from "@/components/app-sidebar-approvals";
import { AppSidebarChannels } from "@/components/app-sidebar-channels";
import { AppSidebarFavorites } from "@/components/app-sidebar-favorites";
import { AppSidebarItem } from "@/components/app-sidebar-item";
import { AppSidebarPublishers } from "@/components/app-sidebar-publishers";
import { LanguageMenu } from "@/components/language-menu";
import { ProfileMenu } from "@/components/profile/profile-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  useSidebar,
} from "@/components/ui/sidebar";
import { useAppState } from "@/lib/use-app-state";

// Until My channel holds everything a teacher made (SLJ-283, step 3), their
// courses and programs keep pages of their own.
const teachItems = [
  { href: "/my-channel", icon: Radio, id: "myChannel" },
  { href: "/my-courses", icon: BookOpen, id: "myCourses" },
  { href: "/my-programs", icon: Library, id: "myPrograms" },
] as const;

// "My courses" stays highlighted while you're inside one of your courses
// (the editor) or creating one — they're part of that section.
function isSidebarItemActive(href: string, pathname: string): boolean {
  if (href === "/my-courses") {
    return pathname === href || pathname.startsWith("/drafts/") || pathname === "/courses/new";
  }

  if (href === "/my-programs") {
    return pathname === href || pathname.startsWith("/my-programs/");
  }

  return pathname === href;
}

// The app's sidebar (SLJ-283), the same for learning and teaching: Home, what a
// teacher needs, shortcuts to starred courses and followed channels, and at the
// bottom whose profile it is and the app's language.
function AppSidebar() {
  const { t } = useTranslation();
  const location = useLocation();
  const { setOpenMobile } = useSidebar();
  const { role } = useAppState();

  // As a drawer (narrow windows), close after navigating somewhere.
  useEffect(() => {
    setOpenMobile(false);
  }, [location.pathname, setOpenMobile]);

  return (
    // Down to the window's edge, over the status bar's start, which is empty.
    <Sidebar className="bottom-0" closeLabel={t("drawer.close")}>
      <SidebarContent className="px-2 py-2">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <AppSidebarItem href="/" isActive={location.pathname === "/"} title={t("sidebar.home")}>
                <Home aria-hidden="true" />
                <span>{t("sidebar.home")}</span>
              </AppSidebarItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        {role === "teacher" && (
          <SidebarGroup>
            <SidebarGroupLabel className="px-2 text-muted-foreground">{t("sidebar.teaching")}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {teachItems.map((item) => (
                  <AppSidebarItem
                    href={item.href}
                    isActive={isSidebarItemActive(item.href, location.pathname)}
                    key={item.href}
                    title={t(`sidebar.${item.id}`)}
                  >
                    <item.icon aria-hidden="true" />
                    <span>{t(`sidebar.${item.id}`)}</span>
                  </AppSidebarItem>
                ))}
                {/* What's new on your courses (SLJ-149), then versions waiting
                    for your approval (SLJ-11). */}
                <AppSidebarActivity />
                <AppSidebarApprovals />
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
        <AppSidebarFavorites />
        <AppSidebarChannels />
        {/* Its own section (SLJ-108). */}
        <AppSidebarPublishers />
      </SidebarContent>
      <SidebarFooter className="flex-row items-center px-4">
        <ProfileMenu />
        <LanguageMenu />
      </SidebarFooter>
    </Sidebar>
  );
}

export { AppSidebar };
