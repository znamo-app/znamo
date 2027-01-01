import { ChevronLeft } from "lucide-react";
import type { ReactNode, Ref } from "react";
import { useTranslation } from "react-i18next";

import { LanguageSwitcher } from "@/components/language-switcher";
import { Button } from "@/components/ui/button";
import { CardDescription, CardTitle } from "@/components/ui/card";
import { Logo } from "@/components/ui/logo";
import { PaperBackdrop } from "@/components/ui/paper-backdrop";
import { useAppState } from "@/lib/use-app-state";

// The screens around the app itself (onboarding, "Who's learning?", a
// profile's password): what's on them stands on squared paper, and scrolls if
// the window is too short.
export function StartScreen({ children }: { children: ReactNode }) {
  return (
    <PaperBackdrop>
      <div className="relative flex min-h-full flex-col items-center justify-center gap-3 p-5">{children}</div>
    </PaperBackdrop>
  );
}

// "Who's learning?" and the password step after it are one page that changes
// (SLJ-284), so what they share stays at the same height: it's measured from
// the top, not centered. `onBack` shows the way back to "Who's learning?".
export function StartStage({
  children,
  description,
  headingRef,
  onBack,
  title,
}: {
  children: ReactNode;
  description: string;
  headingRef?: Ref<HTMLDivElement>;
  onBack?: () => void;
  title: string;
}) {
  const { t } = useTranslation();
  const { locale, setLocale } = useAppState();

  return (
    <div className="flex w-full max-w-205 flex-1 flex-col items-center gap-8 pt-[10vh]">
      {onBack && (
        <Button className="absolute top-5 left-5" data-testid="back-to-profiles" onClick={onBack} variant="ghost">
          <ChevronLeft aria-hidden="true" />
          {t("profiles.pickerTitle")}
        </Button>
      )}
      <div className="absolute top-5 right-5">
        <LanguageSwitcher locale={locale} onLocaleChange={setLocale} />
      </div>
      <Logo />
      <div className="flex flex-col gap-2 text-center" ref={headingRef}>
        <CardTitle render={<h1 />} size="xl">
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </div>
      {children}
    </div>
  );
}
