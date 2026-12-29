import { router } from "expo-router";
import ArrowLeft from "lucide-react-native/icons/arrow-left";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { SplitScreen, SplitScreenContent, SplitScreenFooter, SplitScreenHeader, SplitScreenMedia } from "@/components/ui/split-screen";
import { Text } from "@/components/ui/text";
import { useProfiles } from "@/lib/profile";
import { space } from "@/theme/theme";

const STEP_COUNT = 3;

type OnboardingStepProps = {
  children: ReactNode;
  description?: string;
  // The step's button, at the bottom.
  footer?: ReactNode;
  // The picture on the green side.
  media: ReactNode;
  step: number;
  title: string;
};

// One step of the first start: name, avatar, role. The same frame for each,
// as on the desktop.
export function OnboardingStep({ children, description, footer, media, step, title }: OnboardingStepProps) {
  const { t } = useTranslation();
  const hasProfiles = useProfiles().length > 0;
  return (
    <SplitScreen>
      <SplitScreenMedia>{media}</SplitScreenMedia>
      <SplitScreenContent>
        <SplitScreenHeader>
          {/* The first has one too when it's for another profile ("Who's learning?"). */}
          {(step > 1 || hasProfiles) && (
            <Button onPress={() => router.back()} style={{ marginLeft: -space[3] }} variant="ghost">
              <Icon as={ArrowLeft} />
              <Text>{t("mobile.onboarding.back")}</Text>
            </Button>
          )}
          <Text variant="caption">{t("mobile.onboarding.step", { current: step, total: STEP_COUNT })}</Text>
        </SplitScreenHeader>
        <View style={{ gap: space[1.5] }}>
          <Text variant="title">{title}</Text>
          {description !== undefined && <Text tone="muted">{description}</Text>}
        </View>
        {children}
      </SplitScreenContent>
      <SplitScreenFooter>{footer}</SplitScreenFooter>
    </SplitScreen>
  );
}
