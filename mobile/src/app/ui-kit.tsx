import { useTranslation } from "react-i18next";
import { router } from "expo-router";

import { UiPreview } from "@/components/ui-preview";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader, ScreenHeaderContent, ScreenHeaderLeave, ScreenHeaderTitle } from "@/components/ui/screen-header";

// Every primitive and variant, to check them on a phone. Development builds
// only: Learn shows its button when __DEV__.
export default function UiKitScreen() {
  const { t } = useTranslation();
  return (
    <Screen
      header={
        <ScreenHeader>
          <ScreenHeaderLeave label={t("mobile.uiKit.back")} onPress={() => router.back()} to="back" />
          <ScreenHeaderContent>
            <ScreenHeaderTitle>{t("mobile.uiKit.title")}</ScreenHeaderTitle>
          </ScreenHeaderContent>
        </ScreenHeader>
      }
    >
      <UiPreview />
    </Screen>
  );
}
