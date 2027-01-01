import { Fragment } from "react";
import { useTranslation } from "react-i18next";

import { FilterChip, FilterChips, FilterChipsSeparator } from "@/components/ui/filter-chips";

// What it is, then how far along it is. One at a time.
const FILTERS = {
  all: "home.filters.all",
  courses: "home.filters.courses",
  programs: "home.filters.programs",
  "in-progress": "home.filters.inProgress",
  finished: "home.filters.finished",
} as const;

export type HomeFilter = keyof typeof FILTERS;

export function HomeFilters({ filter, onChange }: { filter: HomeFilter; onChange: (filter: HomeFilter) => void }) {
  const { t } = useTranslation();

  return (
    <FilterChips aria-label={t("home.filters.label")}>
      {(Object.keys(FILTERS) as HomeFilter[]).map((one) => (
        <Fragment key={one}>
          {one === "in-progress" && <FilterChipsSeparator />}
          <FilterChip data-testid={`home-filter-${one}`} onClick={() => onChange(one)} selected={one === filter}>
            {t(FILTERS[one])}
          </FilterChip>
        </Fragment>
      ))}
    </FilterChips>
  );
}
