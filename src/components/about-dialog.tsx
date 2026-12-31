import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Logo } from "@/components/ui/logo";
import { version } from "../../package.json";

// What this app is and which version of it runs.
export function AboutDialog({ onOpenChange, open }: { onOpenChange: (open: boolean) => void; open: boolean }) {
  const { t } = useTranslation();

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent className="sm:max-w-sm" data-testid="about">
        <Logo />
        <DialogHeader>
          <DialogTitle>{t("menu.about")}</DialogTitle>
          <DialogDescription>{t("about.description")}</DialogDescription>
          <DialogDescription>{t("about.version", { version })}</DialogDescription>
        </DialogHeader>
        {/* Opens in the system browser (electron/window-security.ts). */}
        <Button className="justify-self-start" render={<a href="https://znamo.app" rel="noreferrer" target="_blank" />} variant="secondary">
          znamo.app
        </Button>
      </DialogContent>
    </Dialog>
  );
}
