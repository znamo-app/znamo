import { useTranslation } from "react-i18next";
import { type BarcodeScanningResult, CameraView, useCameraPermissions } from "expo-camera";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Linking, View } from "react-native";

import { FoundCard } from "@/components/found-card";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Screen } from "@/components/ui/screen";
import { Spinner } from "@/components/ui/spinner";
import { ScreenHeader, ScreenHeaderContent, ScreenHeaderDescription, ScreenHeaderLeave, ScreenHeaderTitle } from "@/components/ui/screen-header";
import { Text } from "@/components/ui/text";
import { Viewfinder } from "@/components/ui/viewfinder";
import { shareCodeFromText } from "@znamo/course/app-links";
import { hasCourse } from "@/lib/courses";
import { cancelDownload, download } from "@/lib/downloads";
import { hasProgram } from "@/lib/programs";
import { useProfile } from "@/lib/profile";
import { type Found, PeekError, peekCode } from "@/lib/worker";
import { space } from "@/theme/theme";

// Import, like the desktop's (SLJ-153), for courses and programs: a code (scanned, pasted, or from a
// tapped znamo://import/<code> link, `initialCode`) is first looked up among
// those sharing it, and the course is shown; nothing downloads until the
// student taps Import. Finding reads only the course's small files.
//
// For now the download runs on this screen; the desktop's background
// download (SLJ-43) comes later.

type Step =
  | { kind: "scan" }
  | { kind: "finding"; code: string }
  // `here`: already on this phone.
  | { kind: "found"; code: string; found: Found; here: boolean }
  | { kind: "problem"; code: string; message: string }
  | { kind: "importing"; code: string; found: Found };

// `first`: the end of the first start, asking for a first course.
export function ImportScreen({ first = false, initialCode = "" }: { first?: boolean; initialCode?: string }) {
  const { t } = useTranslation();
  const role = useProfile()?.role;
  const [step, setStep] = useState<Step>({ kind: "scan" });
  const [pasted, setPasted] = useState("");
  const [caption, setCaption] = useState<string>(t("mobile.import.scanCaption"));
  const [error, setError] = useState<string | null>(null);
  // The last QR code that wasn't a Znamo code: the camera reports it many
  // times a second while it's in view, so it's only looked at once.
  const lastRejected = useRef<string | null>(null);
  // Only the latest lookup may change the screen (Scan again while finding).
  const lookup = useRef(0);

  async function find(code: string) {
    const id = ++lookup.current;
    setError(null);
    setStep({ kind: "finding", code });
    try {
      const found = await peekCode(code);
      if (id !== lookup.current) return;
      if (found.kind === "channel") {
        setStep({ kind: "problem", code, message: t("mobile.import.channelNotYet") });
        return;
      }
      const here = await (found.kind === "program" ? hasProgram(found.id) : hasCourse(found.id));
      if (id === lookup.current) setStep({ kind: "found", code, found, here });
    } catch (failure) {
      if (id !== lookup.current) return;
      const message =
        failure instanceof PeekError && failure.code === "NOT_FOUND"
          ? t("mobile.import.nobodyOnline")
          : failure instanceof PeekError && failure.code === "NOT_ZNAMO"
            ? t("mobile.import.notZnamo")
            : t("mobile.import.lookupFailed", { message: (failure as Error).message });
      setStep({ kind: "problem", code, message });
    }
  }

  // A tapped link: look it up straight away (finding imports nothing).
  useEffect(() => {
    const code = shareCodeFromText(initialCode);
    if (code) void find(code);
    // Only for the code the screen opened with.
  }, []);

  function onScanned({ data }: BarcodeScanningResult) {
    if (step.kind !== "scan" || data === lastRejected.current) return;
    const code = shareCodeFromText(data);
    if (!code) {
      lastRejected.current = data;
      setCaption(t("mobile.import.notZnamoQr"));
      return;
    }
    void find(code);
  }

  function scanAgain() {
    lookup.current += 1;
    lastRejected.current = null;
    setCaption(t("mobile.import.scanCaption"));
    setError(null);
    setStep({ kind: "scan" });
  }

  // Its own page, in place of Import.
  const open = (kind: "course" | "program", id: string) => router.replace(kind === "program" ? `/program/${id}` : `/course/${id}`);

  async function onImport(code: string, found: Found) {
    setStep({ kind: "importing", code, found });
    setError(null);
    try {
      const imported = await download(code);
      if (imported) open(imported.kind, imported.id);
      else setStep({ kind: "found", code, found, here: false });
    } catch (failure) {
      setError(t("mobile.import.failed", { message: (failure as Error).message }));
      setStep({ kind: "found", code, found, here: false });
    }
  }

  const pastedCode = shareCodeFromText(pasted);

  return (
    <Screen
      footer={
        first &&
        step.kind === "scan" && (
          <Button onPress={() => router.back()} size="lg" style={{ flex: 1 }} variant="secondary">
            {t("mobile.onboarding.skip")}
          </Button>
        )
      }
      header={
        <ScreenHeader>
          <ScreenHeaderLeave label={t("mobile.import.close")} onPress={() => router.back()} to="close" />
          <ScreenHeaderContent>
            <ScreenHeaderDescription>{t("mobile.import.subtitle")}</ScreenHeaderDescription>
            <ScreenHeaderTitle>{t(first ? "mobile.onboarding.firstTitle" : "mobile.import.title")}</ScreenHeaderTitle>
          </ScreenHeaderContent>
        </ScreenHeader>
      }
    >
      {step.kind === "scan" && (
        <>
          {first && <Text tone="muted">{t(role === "teacher" ? "mobile.onboarding.firstTeacher" : "mobile.onboarding.firstStudent")}</Text>}
          <Camera caption={caption} onScanned={onScanned} />
          <Card>
            <Text tone="muted" variant="caption" weight="semibold">
              {t("mobile.import.codeLabel")}
            </Text>
            <Input
              accessibilityLabel={t("mobile.import.codeLabel")}
              autoCapitalize="none"
              autoCorrect={false}
              onChangeText={setPasted}
              placeholder={t("mobile.import.codePlaceholder")}
              value={pasted}
            />
            {pasted.trim() !== "" && !pastedCode && (
              <Text tone="destructive" variant="caption">
                {t("mobile.import.codeInvalid")}
              </Text>
            )}
            <Button disabled={!pastedCode} onPress={() => pastedCode && find(pastedCode)} size="lg">
              {t("mobile.import.find")}
            </Button>
          </Card>
        </>
      )}

      {step.kind === "finding" && (
        <Card>
          <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
            <Spinner />
            <Text style={{ flex: 1 }}>{t("mobile.import.finding")}</Text>
          </View>
          <Button onPress={scanAgain} size="lg" variant="secondary">
            {t("mobile.import.scanAgain")}
          </Button>
        </Card>
      )}

      {(step.kind === "found" || step.kind === "importing") && (
        <FoundCard
          actions={
            <>
              {step.kind === "found" && step.here && <Alert variant="info">{t("mobile.import.alreadyHere")}</Alert>}
              <CardFooter>
                {step.kind === "importing" ? (
                  <Button onPress={() => cancelDownload(step.code)} size="lg" style={{ flex: 1 }} variant="secondary">
                    {t("mobile.import.cancel")}
                  </Button>
                ) : (
                  <Button onPress={scanAgain} size="lg" style={{ flex: 1 }} variant="secondary">
                    {t("mobile.import.scanAgain")}
                  </Button>
                )}
                {step.kind === "found" && step.here ? (
                  <Button onPress={() => open(step.found.kind === "program" ? "program" : "course", step.found.id)} size="lg" style={{ flex: 1 }}>
                    {t("mobile.import.open")}
                  </Button>
                ) : (
                  <Button
                    disabled={step.kind === "importing" || step.found.contents?.limit != null}
                    onPress={() => onImport(step.code, step.found)}
                    size="lg"
                    style={{ flex: 1 }}
                  >
                    {t(step.found.kind === "program" ? "mobile.import.importProgram" : "mobile.import.importButton")}
                  </Button>
                )}
              </CardFooter>
            </>
          }
          found={step.found}
        />
      )}
      {step.kind === "importing" && (
        <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
          <Spinner />
          <Text variant="caption">{t("mobile.import.importing")}</Text>
        </View>
      )}

      {step.kind === "problem" && (
        <Card>
          <Alert variant="warning">{step.message}</Alert>
          <CardFooter>
            <Button onPress={scanAgain} size="lg" style={{ flex: 1 }} variant="secondary">
              {t("mobile.import.scanAgain")}
            </Button>
            <Button onPress={() => find(step.code)} size="lg" style={{ flex: 1 }}>
              {t("mobile.import.tryAgain")}
            </Button>
          </CardFooter>
        </Card>
      )}

      {error && <Alert variant="destructive">{error}</Alert>}
    </Screen>
  );
}

// The viewfinder in its three states: asking for the camera, the camera
// turned off in Settings, and scanning.
function Camera({ caption, onScanned }: { caption: string; onScanned: (result: BarcodeScanningResult) => void }) {
  const { t } = useTranslation();
  const [permission, requestPermission] = useCameraPermissions();
  if (!permission) return <Viewfinder caption={t("mobile.import.scanCaption")} />;
  if (!permission.granted) {
    return permission.canAskAgain ? (
      <Viewfinder action={<Button onPress={requestPermission} variant="secondary">{t("mobile.import.cameraAllow")}</Button>} caption={t("mobile.import.cameraAsk")} />
    ) : (
      <Viewfinder action={<Button onPress={() => Linking.openSettings()} variant="secondary">{t("mobile.import.openSettings")}</Button>} caption={t("mobile.import.cameraOff")} />
    );
  }
  return (
    <Viewfinder caption={caption}>
      <CameraView barcodeScannerSettings={{ barcodeTypes: ["qr"] }} facing="back" onBarcodeScanned={onScanned} style={{ flex: 1 }} />
    </Viewfinder>
  );
}
