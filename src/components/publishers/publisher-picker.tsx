import { Pencil } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { PublisherDialog } from "@/components/publishers/publisher-dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { usePublisherName, usePublishersQuery } from "@/lib/publishers-queries";

// Picks someone from the address book (SLJ-108) by name: sets their Publisher
// ID. The pencil renames or removes the one picked, the only place that does.
// Not shown while the address book is empty.
export function PublisherPicker({
  disabled = false,
  onPick,
  value,
}: {
  disabled?: boolean;
  // "" when the one picked was removed.
  onPick: (publisherId: string) => void;
  // The Publisher ID entered so far: shown as picked when it's in the book.
  value: string;
}) {
  const { t } = useTranslation();
  const { data: publishers = [] } = usePublishersQuery();
  const nameOf = usePublisherName();
  const [isEditing, setIsEditing] = useState(false);
  if (publishers.length === 0) return null;
  const picked = publishers.find((entry) => entry.publisherId === value.trim()) ?? null;

  return (
    <div className="flex flex-col gap-1.5">
      <Label>{t("publishers.pickLabel")}</Label>
      <div className="flex items-center gap-1.5">
        <Select disabled={disabled} onValueChange={(next) => onPick(String(next))} value={picked?.publisherId ?? ""}>
          <SelectTrigger className="min-w-0 flex-1" data-testid="publisher-picker">
            <SelectValue>{picked ? nameOf(picked.publisherId) : t("publishers.pickPlaceholder")}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {publishers.map((entry) => (
              <SelectItem key={entry.publisherId} value={entry.publisherId}>
                {nameOf(entry.publisherId)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {picked && (
          <Button
            aria-label={t("publishers.edit")}
            data-testid="publisher-edit"
            disabled={disabled}
            onClick={() => setIsEditing(true)}
            size="icon"
            title={t("publishers.edit")}
            variant="secondary"
          >
            <Pencil aria-hidden="true" />
          </Button>
        )}
      </div>
      {isEditing && picked && (
        <PublisherDialog
          entry={picked}
          onClose={() => setIsEditing(false)}
          onRemoved={() => {
            setIsEditing(false);
            onPick("");
          }}
          open
        />
      )}
    </div>
  );
}
