import { useTranslation } from "react-i18next";

import { AvatarPicker } from "@/components/avatar-picker";
import { ProfileNameSetting } from "@/components/profile/profile-name-setting";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldTitle } from "@/components/ui/field";
import { useMyAvatar } from "@/lib/use-my-avatar";

// Your name and avatar, from the menu under your name (SLJ-283). Each is saved
// as it changes, as in Settings, where they are too.
export function EditProfileDialog({ onOpenChange, open }: { onOpenChange: (open: boolean) => void; open: boolean }) {
  const { t } = useTranslation();
  const { avatar, saveAvatar } = useMyAvatar();

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent className="sm:max-w-xl" data-testid="edit-profile">
        <DialogHeader>
          <DialogTitle>{t("menu.editProfile")}</DialogTitle>
        </DialogHeader>
        <ProfileNameSetting />
        <Field>
          <FieldTitle>{t("settings.interface.avatar")}</FieldTitle>
          <AvatarPicker aria-label={t("settings.interface.avatar")} onChange={(next) => saveAvatar(next)} value={avatar} />
        </Field>
        <DialogFooter>
          <DialogClose render={<Button />}>{t("menu.editProfileDone")}</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
