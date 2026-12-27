import { createContext, type ReactNode, useContext, useState } from "react";

import type { ProfileLook } from "@/components/profile-avatar";

// What's been answered so far on the first start: kept only while setting up,
// and saved as the profile at the last step (createProfile). Leaving halfway
// saves nothing.
type Draft = { draft: ProfileLook | null; setDraft: (draft: ProfileLook) => void };

const DraftContext = createContext<Draft | null>(null);

export function OnboardingDraft({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<ProfileLook | null>(null);
  return <DraftContext value={{ draft, setDraft }}>{children}</DraftContext>;
}

export function useOnboardingDraft(): Draft {
  const value = useContext(DraftContext);
  if (!value) throw new Error("useOnboardingDraft outside onboarding");
  return value;
}
