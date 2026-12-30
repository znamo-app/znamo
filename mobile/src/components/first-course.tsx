import { router } from "expo-router";
import Camera from "lucide-react-native/icons/camera";
import ClipboardPaste from "lucide-react-native/icons/clipboard-paste";
import QrCode from "lucide-react-native/icons/qr-code";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { ItemMedia } from "@/components/ui/item";
import { Text } from "@/components/ui/text";
import { useProfile } from "@/lib/profile";
import { space } from "@/theme/theme";

const WIDTH = 620;

// Learn before there's a course: how to get the first one.
export function FirstCourse() {
  const { t } = useTranslation();
  const profile = useProfile();
  if (!profile) return null;
  return (
    <View style={{ width: "100%", maxWidth: WIDTH, alignSelf: "center", gap: space[3.5] }}>
      <Text variant="heading">{t("mobile.learn.firstTitle", { name: profile.name })}</Text>
      <Card>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
          <ItemMedia size="lg">
            <Icon as={QrCode} size="lg" />
          </ItemMedia>
          <View style={{ flex: 1, gap: space[0.5] }}>
            <CardTitle>{t("mobile.learn.scanTitle")}</CardTitle>
            <CardDescription>{t(profile.role === "teacher" ? "mobile.learn.scanTeacher" : "mobile.learn.scanDescription")}</CardDescription>
          </View>
        </View>
        <Button onPress={() => router.push("/import")} size="lg">
          <Icon as={Camera} />
          <Text>{t("mobile.learn.scan")}</Text>
        </Button>
        <Button onPress={() => router.push("/import?paste=1")} size="lg" variant="ghost">
          <Icon as={ClipboardPaste} />
          <Text>{t("mobile.learn.paste")}</Text>
        </Button>
      </Card>
    </View>
  );
}
