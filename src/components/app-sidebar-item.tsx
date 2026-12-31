import { SquarePlus, StarOff } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { OverflowTooltip } from "@/components/ui/overflow-tooltip";
import { SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";
import { useOptionalAppTabs } from "@/lib/use-app-tabs";
import { useNewTabLink } from "@/lib/use-new-tab-link";

// One link in the app sidebar. Right-click: "Open in new tab" (SLJ-12), and
// for a favorite, "Remove from favorites"; a middle-click or ⌘-click opens it
// in a new tab too.
export function AppSidebarItem({
  badge,
  children,
  href,
  isActive,
  label,
  onUnfavorite,
  testId,
  title,
}: {
  // Shown at the item's end, e.g. how many approvals wait.
  badge?: ReactNode;
  children: ReactNode;
  href: string;
  isActive: boolean;
  // Read out instead of the name, when a badge says something only by its look.
  label?: string;
  // A favorite's star, taken off from the menu.
  onUnfavorite?: () => void;
  testId?: string;
  // Its whole name, shown when the sidebar has to cut it short.
  title: string;
}) {
  const { t } = useTranslation();
  const tabs = useOptionalAppTabs();
  const newTabLink = useNewTabLink(href);

  return (
    <SidebarMenuItem data-testid={testId}>
      <ContextMenu>
        <ContextMenuTrigger className="contents">
          <OverflowTooltip
            content={title}
            render={<SidebarMenuButton aria-label={label} isActive={isActive} render={<Link to={href} {...newTabLink} />} />}
            side="right"
          >
            {children}
          </OverflowTooltip>
        </ContextMenuTrigger>
        <ContextMenuContent className="w-52">
          <ContextMenuItem onClick={() => tabs?.open(href)}>
            <SquarePlus aria-hidden="true" />
            {t("titleBar.openInNewTab")}
          </ContextMenuItem>
          {onUnfavorite && (
            <>
              <ContextMenuSeparator />
              <ContextMenuItem onClick={onUnfavorite}>
                <StarOff aria-hidden="true" />
                {t("courseProgress.unfavorite")}
              </ContextMenuItem>
            </>
          )}
        </ContextMenuContent>
      </ContextMenu>
      {badge}
    </SidebarMenuItem>
  );
}
