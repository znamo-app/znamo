import { Globe } from "lucide-react";
import { useTranslation } from "react-i18next";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenuButton } from "@/components/ui/sidebar";
import { locales, type Locale } from "@/lib/i18n";
import { localeLabelKeys } from "@/lib/locale-labels";
import { useAppState } from "@/lib/use-app-state";
import { localeCodes } from "@znamo/course/locale";

// The app's language, beside your name in the sidebar (SLJ-283): a globe with
// the language in two letters, opening the list. No flags: a flag is a
// country, and both Serbian scripts would get the same one.
export function LanguageMenu() {
  const { t } = useTranslation();
  const { locale, setLocale } = useAppState();
  const label = t("language.current", { language: t(localeLabelKeys[locale]) });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<SidebarMenuButton aria-label={label} className="w-auto shrink-0" data-testid="language-menu" title={label} />}
      >
        <Globe aria-hidden="true" />
        <span>{localeCodes[locale]}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-40" side="top">
        <DropdownMenuRadioGroup onValueChange={(value) => setLocale(value as Locale)} value={locale}>
          {locales.map((option) => (
            <DropdownMenuRadioItem closeOnClick key={option} lang={option} value={option}>
              {t(localeLabelKeys[option])}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
