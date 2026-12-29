import Radio from "lucide-react-native/icons/radio";
import { useTranslation } from "react-i18next";

import { ImportButton } from "@/components/import-button";
import { ProfileMenu } from "@/components/profile-menu";
import { EmptyState, EmptyStateDescription, EmptyStateMedia, EmptyStateTitle } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader, ScreenHeaderActions, ScreenHeaderTitle } from "@/components/ui/screen-header";

// Channels: the teachers' pages you follow. Empty until following lands.
export default function ChannelsScreen() {
  const { t } = useTranslation();
  return (
    <Screen
      inTabs
      header={
        <ScreenHeader variant="tab">
          <ScreenHeaderTitle>{t("mobile.tabs.channels")}</ScreenHeaderTitle>
          <ScreenHeaderActions>
            <ImportButton />
            <ProfileMenu />
          </ScreenHeaderActions>
        </ScreenHeader>
      }
    >
      <EmptyState>
        <EmptyStateMedia>
          <Icon as={Radio} size="lg" />
        </EmptyStateMedia>
        <EmptyStateTitle>{t("mobile.channels.emptyTitle")}</EmptyStateTitle>
        <EmptyStateDescription>{t("mobile.channels.emptyDescription")}</EmptyStateDescription>
      </EmptyState>
    </Screen>
  );
}
