import { useState } from "react";
import { useTranslation } from "react-i18next";

import { CopyableCode } from "@/components/copyable-code";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { CardDescription } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import type { PublisherEntry } from "@znamo/course/publishers";
import { useRemovePublisherMutation, useSavePublisherMutation } from "@/lib/publishers-queries";

const MAX_LABEL_LENGTH = 80;

// Someone in the address book (SLJ-108): their id to copy, the name you know
// them by, and Remove. The name is only what you call them: it proves nothing
// about who they are.
export function PublisherDialog({
  entry,
  onClose,
  onRemoved,
  open,
}: {
  entry: PublisherEntry;
  onClose: () => void;
  // Also closes it.
  onRemoved: () => void;
  open: boolean;
}) {
  const { t } = useTranslation();
  const [label, setLabel] = useState(entry.label ?? "");
  const saveMutation = useSavePublisherMutation();
  const removeMutation = useRemovePublisherMutation();
  const isBusy = saveMutation.isPending || removeMutation.isPending;
  const error = saveMutation.error ?? removeMutation.error;

  return (
    <Dialog onOpenChange={(nextOpen) => !nextOpen && !isBusy && onClose()} open={open}>
      <DialogContent className="w-[min(32rem,calc(100vw-2rem))]" data-testid="publisher-dialog">
        <DialogHeader>
          <DialogTitle>{t("publishers.editTitle")}</DialogTitle>
          <DialogDescription>{t("publishers.editDescription")}</DialogDescription>
        </DialogHeader>
        <CopyableCode label={t("publishers.publisherId")} testId="publisher-id" value={entry.publisherId} />
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="publisher-label">{t("publishers.label")}</Label>
          <Input
            data-testid="publisher-label"
            disabled={isBusy}
            id="publisher-label"
            maxLength={MAX_LABEL_LENGTH}
            onChange={(event) => setLabel(event.target.value)}
            placeholder={entry.claimedName ?? t("publishers.labelPlaceholder")}
            value={label}
          />
          {entry.claimedName && (
            <CardDescription data-testid="publisher-claimed-name">
              {t("publishers.claimedNameHint", { name: entry.claimedName })}
            </CardDescription>
          )}
          <CardDescription>{t("publishers.labelHint")}</CardDescription>
        </div>
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error.message}</AlertDescription>
          </Alert>
        )}
        <DialogFooter>
          <Button
            data-testid="publisher-remove"
            disabled={isBusy}
            onClick={() => removeMutation.mutate(entry.publisherId, { onSuccess: onRemoved })}
            variant="destructive"
          >
            {t("publishers.remove")}
          </Button>
          <Button disabled={isBusy} onClick={onClose} variant="secondary">
            {t("publishers.cancel")}
          </Button>
          <Button
            data-testid="publisher-save"
            disabled={isBusy}
            onClick={() => saveMutation.mutate({ label: label.trim() || null, publisherId: entry.publisherId }, { onSuccess: onClose })}
          >
            {saveMutation.isPending && <Spinner aria-hidden="true" />}
            {t("publishers.save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
