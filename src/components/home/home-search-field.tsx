import { Search } from "lucide-react";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";

// Home's search, which ⌘K (Ctrl+K) goes to and Esc clears.
export function HomeSearchField({ onChange, value }: { onChange: (value: string) => void; value: string }) {
  const { t } = useTranslation();
  const field = useRef<HTMLDivElement>(null);
  const isMac = document.documentElement.dataset.platform === "mac";

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.shiftKey || !(isMac ? event.metaKey : event.ctrlKey)) return;
      if (event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      field.current?.querySelector("input")?.focus();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isMac]);

  return (
    <InputGroup className="w-72 min-w-0 shrink" ref={field} variant="filled">
      <InputGroupAddon>
        <Search aria-hidden="true" />
      </InputGroupAddon>
      <InputGroupInput
        aria-label={t("home.search")}
        data-testid="course-search"
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") onChange("");
        }}
        placeholder={t("home.search")}
        value={value}
      />
      {value === "" && <InputGroupAddon align="inline-end">{isMac ? "⌘K" : "Ctrl K"}</InputGroupAddon>}
    </InputGroup>
  );
}
