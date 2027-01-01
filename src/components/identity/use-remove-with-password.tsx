import { useState, type ReactNode } from "react";

import { UnlockIdentityDialog, type RemovingKind } from "@/components/identity/unlock-identity-dialog";
import { isIdentityLockedError } from "@/lib/publisher-identity-queries";

// Removing a published course or program, or a seeder, after "are you sure"
// (SLJ-285). Main decides whether it needs the publishing identity's password:
// it refuses while the identity is locked, then this asks for the password and
// removes it once it's right. Cancel, or a wrong password, removes nothing.
//
// `isConfirming` is false once the password was asked for: the "are you sure"
// dialog makes way, and only comes back if removing then fails.
export function useRemoveWithPassword({
  kind,
  onCancel,
  onRemoved,
  remove,
}: {
  kind: RemovingKind;
  onCancel: () => void;
  onRemoved: () => void;
  remove: (id: string) => Promise<unknown>;
}): { isConfirming: boolean; passwordDialog: ReactNode; requestRemove: (id: string) => Promise<void> } {
  const [step, setStep] = useState<"confirm" | "password" | "removing">("confirm");
  const [waitingId, setWaitingId] = useState<string | null>(null);

  async function requestRemove(id: string) {
    try {
      await remove(id);
    } catch (error) {
      if (isIdentityLockedError(error)) {
        setWaitingId(id);
        setStep("password");
      } else {
        console.error(`Removing the ${kind} failed:`, error);
        setStep("confirm");
      }
      return;
    }
    setStep("confirm");
    onRemoved();
  }

  const passwordDialog = (
    <UnlockIdentityDialog
      onClose={() => {
        setStep("confirm");
        onCancel();
      }}
      onUnlocked={() => {
        setStep("removing");
        if (waitingId) void requestRemove(waitingId);
      }}
      open={step === "password"}
      removing={kind}
    />
  );

  return { isConfirming: step === "confirm", passwordDialog, requestRemove };
}
