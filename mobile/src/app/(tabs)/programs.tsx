import { useTranslation } from "react-i18next";
import { router } from "expo-router";
import Library from "lucide-react-native/icons/library";

import { ImportButton } from "@/components/import-button";
import { Button } from "@/components/ui/button";
import { EmptyState, EmptyStateActions, EmptyStateDescription, EmptyStateMedia, EmptyStateTitle } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader, ScreenHeaderActions, ScreenHeaderTitle } from "@/components/ui/screen-header";

// Programs: sets of courses to take in order. Empty until the phone can
// import programs (the worker already can; the screen comes next).
export default function ProgramsScreen() {
  const { t } = useTranslation();
  return (
    <Screen
      inTabs
      header={
        <ScreenHeader variant="tab">
          <ScreenHeaderTitle>{t("mobile.tabs.programs")}</ScreenHeaderTitle>
          <ScreenHeaderActions>
            <ImportButton />
          </ScreenHeaderActions>
        </ScreenHeader>
      }
    >
      <EmptyState>
        <EmptyStateMedia>
          <Icon as={Library} size="lg" />
        </EmptyStateMedia>
        <EmptyStateTitle>{t("mobile.programs.emptyTitle")}</EmptyStateTitle>
        <EmptyStateDescription>{t("mobile.programs.emptyDescription")}</EmptyStateDescription>
        <EmptyStateActions>
          <Button onPress={() => router.push("/import")}>{t("mobile.programs.importButton")}</Button>
        </EmptyStateActions>
      </EmptyState>
    </Screen>
  );
}
