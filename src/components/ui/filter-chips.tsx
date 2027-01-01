import * as React from "react"

import { cn } from "@/lib/utils"

// Filters for the list below them, one on at a time:
//
//   <FilterChips aria-label={…}>
//     <FilterChip onClick={…} selected>All</FilterChip>
//     <FilterChip onClick={…}>Courses</FilterChip>
//     <FilterChipsSeparator />
//     <FilterChip onClick={…}>Finished</FilterChip>
//   </FilterChips>
function FilterChips({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="filter-chips"
      role="group"
      className={cn("flex flex-wrap items-center gap-1.5", className)}
      {...props}
    />
  )
}

function FilterChip({ className, selected = false, ...props }: React.ComponentProps<"button"> & { selected?: boolean }) {
  return (
    <button
      aria-pressed={selected}
      data-slot="filter-chip"
      type="button"
      className={cn(
        "inline-flex h-8 items-center rounded-full bg-card px-3.5 text-[0.8rem]/4 font-semibold whitespace-nowrap text-card-foreground ring-1 ring-foreground/10 outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-foreground aria-pressed:text-background",
        className
      )}
      {...props}
    />
  )
}

// Between two kinds of filters.
function FilterChipsSeparator({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      aria-hidden="true"
      data-slot="filter-chips-separator"
      className={cn("mx-1 h-5 w-px bg-foreground/20", className)}
      {...props}
    />
  )
}

export { FilterChip, FilterChips, FilterChipsSeparator }
