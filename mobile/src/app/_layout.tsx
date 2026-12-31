import { router, Stack, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef } from "react";

// Sets up the translations before any screen renders.
import "@/lib/i18n";
import { startFollowing } from "@/lib/following";
import { markLinkSeen, usePendingLink } from "@/lib/pending-link";
import { openLastProfile, useProfile, useProfiles } from "@/lib/profile";
import { useAppFonts } from "@/theme/fonts";

// Before the first screen, which depends on whether one is open.
openLastProfile();

// The app's root. With nobody's profile open: "Who's learning?", or the first
// start's steps if there's no profile yet. With one: a stack of screens over
// Learn. Every screen draws its own header (src/components/ui/screen-header.tsx),
// so the stack's are off.
export default function RootLayout() {
  const fontsReady = useAppFonts();
  const profile = useProfile();
  const { code, link } = usePendingLink();
  const hasProfiles = useProfiles().length > 0;
  const inOnboarding = useSegments()[0] === "onboarding";
  const wasClosed = useRef(profile === null);

  useEffect(() => {
    if (!profile) {
      wasClosed.current = true;
      return;
    }
    startFollowing();
    // Someone who tapped a course's link while no profile was open gets that
    // course now. While one is open, the router opens links by itself.
    if (wasClosed.current && code) router.push(`/import/${code}`);
    wasClosed.current = false;
    markLinkSeen(link);
  }, [profile?.id, link]);

  // A moment at most: the fonts are files inside the app.
  if (!fontsReady) return null;

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={profile === null && hasProfiles}>
          <Stack.Screen name="profiles" />
        </Stack.Protected>
        <Stack.Protected guard={profile === null}>
          <Stack.Screen name="onboarding" />
        </Stack.Protected>
        <Stack.Protected guard={profile !== null}>
          <Stack.Screen name="index" />
          <Stack.Screen name="course/[courseId]/index" />
          <Stack.Screen name="course/[courseId]/[sectionId]/[lessonId]" />
          <Stack.Screen name="course/[courseId]/test/[sectionId]/[testId]" />
          <Stack.Screen name="program/[programId]" />
          <Stack.Screen name="channel/[channelId]" />
          <Stack.Screen name="profile" />
          <Stack.Screen name="import/index" options={{ presentation: "modal" }} />
          <Stack.Screen name="import/[code]" options={{ presentation: "modal" }} />
          <Stack.Screen name="ui-kit" />
        </Stack.Protected>
      </Stack>
      <StatusBar style={inOnboarding ? "light" : "dark"} />
    </>
  );
}
