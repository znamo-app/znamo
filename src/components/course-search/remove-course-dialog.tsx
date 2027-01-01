import { useTranslation } from "react-i18next";

import { useRemoveWithPassword } from "@/components/identity/use-remove-with-password";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useRemoveCourseMutation } from "@/lib/course-queries";

type RemoveCourseDialogProps = {
  course: { id: string; title: string } | null;
  onOpenChange: (open: boolean) => void;
  // After a successful removal, e.g. to leave the removed course's page.
  onRemoved?: () => void;
};

export function RemoveCourseDialog({
  course,
  onOpenChange,
  onRemoved,
}: RemoveCourseDialogProps) {
  const { t } = useTranslation();
  const removeCourseMutation = useRemoveCourseMutation();
  const { isConfirming, passwordDialog, requestRemove } = useRemoveWithPassword({
    kind: "course",
    onCancel: () => onOpenChange(false),
    onRemoved: () => {
      onOpenChange(false);
      onRemoved?.();
    },
    remove: removeCourseMutation.mutateAsync,
  });

  return (
    <>
      <Dialog
        onOpenChange={(open) => {
          if (!open && !removeCourseMutation.isPending) {
            onOpenChange(false);
          }
        }}
        open={Boolean(course) && isConfirming}
      >
        <DialogContent className="h-auto w-[min(32rem,calc(100vw-2rem))] rounded-3xl border p-0 shadow-[0_24px_80px_-32px_rgba(41,37,36,0.35)]">
          <DialogHeader className="border-b-0 px-6 py-5">
            <div className="space-y-2">
              <DialogTitle>{t("courseSearch.removeDialogTitle")}</DialogTitle>
              <DialogDescription>
                {t("courseSearch.removeDialogDescription", {
                  title: course?.title ?? "",
                })}
              </DialogDescription>
            </div>
          </DialogHeader>
          <div className="flex justify-end gap-3 px-6 pb-6 pt-0">
            <Button
              onClick={() => {
                onOpenChange(false);
              }}
              variant="secondary"
            >
              {t("courseSearch.cancelRemove")}
            </Button>
            <Button
              data-testid="confirm-remove-course"
              disabled={removeCourseMutation.isPending}
              onClick={() => course && void requestRemove(course.id)}
            >
              {removeCourseMutation.isPending
                ? t("courseSearch.removingCourse")
                : t("courseSearch.confirmRemove")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      {passwordDialog}
    </>
  );
}
