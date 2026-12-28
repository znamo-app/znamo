import { useLinkingURL } from "expo-linking";
import { router, Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef } from "react";

import { shareCodeFromText } from "@znamo/course/app-links";

import { listCourses } from "@/lib/courses";
// Sets up the translations before any screen renders.
import { currentLocale } from "@/lib/i18n";
import { openProfile, useProfile } from "@/lib/profile";
import { startWorker } from "@/lib/worker";
import { useAppFonts } from "@/theme/fonts";

// Before the first screen, which depends on whether there is one.
openProfile();

// The app's root: the first start's steps until there's a profile, then a
// stack of screens over the tabs. Every screen draws its own header
// (src/components/ui/screen-header.tsx), so the stack's are off.
export default function RootLayout() {
  const fontsReady = useAppFonts();
  const profile = useProfile();
  const link = useLinkingURL();
  const settingUp = useRef(profile === null);

  useEffect(() => {
    if (!profile) return;
    startWorker();
    if (!settingUp.current) return;
    settingUp.current = false;
    void openFirstCourse(shareCodeFromText(link ?? ""));
    // Once, when the profile is there; `link` is read as it is then.
  }, [profile]);

  // A moment at most: the fonts are files inside the app.
  if (!fontsReady) return null;

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={profile === null}>
          <Stack.Screen name="onboarding" />
        </Stack.Protected>
        <Stack.Protected guard={profile !== null}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="course/[courseId]/index" />
          <Stack.Screen name="course/[courseId]/[sectionId]/[lessonId]" />
          <Stack.Screen name="course/[courseId]/test/[sectionId]/[testId]" />
          <Stack.Screen name="program/[programId]" />
          <Stack.Screen name="import/index" options={{ presentation: "modal" }} />
          <Stack.Screen name="import/first" options={{ presentation: "modal" }} />
          <Stack.Screen name="import/[code]" options={{ presentation: "modal" }} />
          <Stack.Screen name="ui-kit" />
        </Stack.Protected>
      </Stack>
      <StatusBar style={profile ? "dark" : "light"} />
    </>
  );
}

// After the first start's steps, over Learn: the course whose link was tapped,
// or a first one to scan, since an empty app helps nobody. Not for someone who
// already has courses, from before the phone had profiles.
async function openFirstCourse(code: string | null) {
  if (code) return router.push(`/import/${code}`);
  const courses = await listCourses(currentLocale()).catch(() => []);
  if (courses.length === 0) router.push("/import/first");
}
