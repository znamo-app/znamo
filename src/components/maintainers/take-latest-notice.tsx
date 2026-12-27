import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { useTakeLatestMutation } from "@/lib/maintainers-queries";

// In a shared program's editor (SLJ-268): another maintainer's change went
// online while this copy has edits of its own, so it can't be published until
// it takes the latest version, which replaces those edits (asked first).
// `canTake`: the editor has nothing left to save, so no late save can land on
// top of what was taken.
export function TakeLatestNotice({ canTake, programId }: { canTake: boolean; programId: string }) {
  const { t } = useTranslation();
  const [isConfirming, setIsConfirming] = useState(false);
  const takeMutation = useTakeLatestMutation();

  return (
    <>
      <Alert data-testid="program-behind">
        <AlertTitle>{t("maintainers.behindTitle")}</AlertTitle>
        <AlertDescription>
          <p>{t("maintainers.behindDescription")}</p>
          <Button data-testid="take-latest" onClick={() => setIsConfirming(true)} size="sm" variant="secondary">
            {t("maintainers.takeLatest")}
          </Button>
        </AlertDescription>
      </Alert>
      <Dialog onOpenChange={(open) => !open && !takeMutation.isPending && setIsConfirming(false)} open={isConfirming}>
        <DialogContent className="w-[min(28rem,calc(100vw-2rem))]">
          <DialogHeader>
            <DialogTitle>{t("maintainers.takeLatestTitle")}</DialogTitle>
            <DialogDescription>{t("maintainers.takeLatestDescription")}</DialogDescription>
          </DialogHeader>
          {takeMutation.error && (
            <Alert variant="destructive">
              <AlertDescription>{takeMutation.error.message}</AlertDescription>
            </Alert>
          )}
          <DialogFooter>
            <Button disabled={takeMutation.isPending} onClick={() => setIsConfirming(false)} variant="secondary">
              {t("maintainers.cancel")}
            </Button>
            <Button
              data-testid="confirm-take-latest"
              disabled={!canTake || takeMutation.isPending}
              onClick={() => takeMutation.mutate(programId, { onSuccess: () => setIsConfirming(false) })}
              variant="destructive"
            >
              {takeMutation.isPending && <Spinner aria-hidden="true" />}
              {t("maintainers.takeLatest")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
