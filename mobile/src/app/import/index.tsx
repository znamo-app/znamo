import { useLocalSearchParams } from "expo-router";

import { ImportScreen } from "@/components/import-screen";

// Import, opened from the Import button on every tab, and from Learn while
// it's empty (`?paste=1` to paste a code rather than scan one).
export default function ImportRoute() {
  const { paste } = useLocalSearchParams<{ paste?: string }>();
  return <ImportScreen pasting={paste !== undefined} />;
}
