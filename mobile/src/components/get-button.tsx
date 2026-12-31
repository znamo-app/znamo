import type { TFunction } from "i18next";
import X from "lucide-react-native/icons/x";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Spinner } from "@/components/ui/spinner";
import { cancelDownload, type Download, download, useDownloads } from "@/lib/downloads";

// Gets a course or program by its code, at the end of its row in a program or
// channel; while it's arriving, stops it. The row says how it's going
// (`downloadText`), also when it failed.
export function GetButton({ code, onArrived, title }: { code: string; onArrived: () => void; title: string }) {
  const { t } = useTranslation();
  if (useDownloads()[code]?.status === "running") {
    return (
      <>
        <Spinner />
        <Button accessibilityLabel={t("mobile.programs.cancelGet", { course: title })} onPress={() => cancelDownload(code)} shape="circle" size="icon" variant="ghost">
          <Icon as={X} />
        </Button>
      </>
    );
  }
  return (
    <Button
      accessibilityLabel={t("mobile.programs.getCourse", { course: title })}
      onPress={() => void download(code).then((imported) => imported && onArrived(), () => {})}
      variant="secondary"
    >
      {t("mobile.programs.get")}
    </Button>
  );
}

// Null when nothing has been asked for.
export function downloadText(t: TFunction, state: Download | undefined): string | null {
  if (!state) return null;
  return state.status === "running" ? t("mobile.programs.getting") : t("mobile.programs.getFailed", { message: state.message });
}
