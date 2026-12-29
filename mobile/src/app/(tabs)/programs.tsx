import { router } from "expo-router";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import Library from "lucide-react-native/icons/library";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { ImportButton } from "@/components/import-button";
import { ProfileMenu } from "@/components/profile-menu";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { EmptyState, EmptyStateActions, EmptyStateDescription, EmptyStateMedia, EmptyStateTitle } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item";
import { PictureImage } from "@/components/ui/picture";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader, ScreenHeaderActions, ScreenHeaderTitle } from "@/components/ui/screen-header";
import { currentLocale } from "@/lib/i18n";
import { listPrograms, type ProgramSummary } from "@/lib/programs";
import { useOnShow } from "@/lib/use-on-show";

// Programs: sets of courses to take in order (SLJ-273).
export default function ProgramsScreen() {
  const { t } = useTranslation();
  const [programs, setPrograms] = useState<ProgramSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useOnShow((isCurrent) => {
    listPrograms(currentLocale()).then(
      (found) => isCurrent() && (setPrograms(found), setError(null)),
      (failure: unknown) => isCurrent() && setError((failure as Error).message),
    );
  });

  return (
    <Screen
      inTabs
      header={
        <ScreenHeader variant="tab">
          <ScreenHeaderTitle>{t("mobile.tabs.programs")}</ScreenHeaderTitle>
          <ScreenHeaderActions>
            <ImportButton />
            <ProfileMenu />
          </ScreenHeaderActions>
        </ScreenHeader>
      }
    >
      {error && <Alert variant="destructive">{t("mobile.programs.loadFailed", { message: error })}</Alert>}
      {programs === null ? null : programs.length === 0 ? (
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
      ) : (
        <ItemGroup>
          {programs.map(({ courseCount, hereCount, id, logoUri, title }) => (
            <Item key={id} onPress={() => router.push(`/program/${id}`)}>
              <ItemMedia>{logoUri ? <PictureImage maxHeight={32} uri={logoUri} /> : <Icon as={Library} />}</ItemMedia>
              <ItemContent>
                <ItemTitle>{title || t("mobile.import.untitled")}</ItemTitle>
                <ItemDescription>{t("mobile.programs.here", { here: hereCount, total: courseCount })}</ItemDescription>
              </ItemContent>
              <ItemActions>
                <Icon as={ChevronRight} tone="muted" />
              </ItemActions>
            </Item>
          ))}
        </ItemGroup>
      )}
    </Screen>
  );
}
