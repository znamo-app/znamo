import type { ReactNode } from "react";

import { PasswordStep } from "@/components/profile/password-step";
import { StartScreen } from "@/components/profile/start-screen";
import {
  useIdentityStatusQuery,
  useOpenWithoutPublishingMutation,
  useUnlockIdentityMutation,
} from "@/lib/publisher-identity-queries";
import { useMyAvatar } from "@/lib/use-my-avatar";

// The only profile on this computer opens at start without "Who's learning?",
// so its courses are online right away. If it has a publishing identity, its
// password is asked for here, before Home (SLJ-55), in the same step as after
// picking a profile (SLJ-284).
export function PublisherPasswordGate({ children }: { children: ReactNode }) {
  const { data: status } = useIdentityStatusQuery();

  if (!status) {
    return null;
  }

  return status.askBeforeHome ? <OpenProfilePassword /> : <>{children}</>;
}

function OpenProfilePassword() {
  const { avatar } = useMyAvatar();
  const { mutateAsync: unlock } = useUnlockIdentityMutation();
  const { mutateAsync: openWithoutPublishing } = useOpenWithoutPublishingMutation();

  return (
    <StartScreen>
      <PasswordStep
        avatar={avatar}
        onBack={() => void window.profiles.switchProfile()}
        onOpen={async (how) => {
          if ("withoutPublishing" in how) {
            await openWithoutPublishing();
            return "opened";
          }
          return "error" in (await unlock(how)) ? "wrongPassword" : "opened";
        }}
      />
    </StartScreen>
  );
}
