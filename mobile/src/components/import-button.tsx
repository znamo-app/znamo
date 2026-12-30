import { useTranslation } from "react-i18next";
import { router } from "expo-router";
import QrCode from "lucide-react-native/icons/qr-code";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";

// The Import button at the top of Learn: a QR mark and "Import". It opens
// Import, which starts with the camera.
export function ImportButton() {
  const { t } = useTranslation();
  return (
    <Button
      accessibilityLabel={t("mobile.learn.importAction")}
      onPress={() => router.push("/import")}
      shape="circle"
      variant="secondary"
    >
      <Icon as={QrCode} />
      <Text>{t("mobile.learn.importLabel")}</Text>
    </Button>
  );
}
