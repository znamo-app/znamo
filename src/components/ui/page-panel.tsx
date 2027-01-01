import * as React from "react";

import { cn } from "@/lib/utils";

// The page card inside the app frame: rounded on all corners, page background,
// lifted off the frame by a hairline border. It doesn't scroll itself — its
// `PageBody` does — so the toolbar at its top stays put and the scrollbar sits
// inside the rounded card. Printing strips the card entirely (no margin,
// radius, border, background or clipping), so paper shows only the content.
//
// `surface`: `sheet` is white, for what's read or written (lessons, tests, the
// editor); `paper` is for every other page, with white cards on it.
//
// `immersive` (full screen for writing): the card fills the window, without
// its margin, corners, border or shadow.
function PagePanel({
  className,
  immersive = false,
  surface = "sheet",
  ...props
}: React.ComponentProps<"div"> & { immersive?: boolean; surface?: "paper" | "sheet" }) {
  return (
    <div
      data-slot="page-panel"
      data-immersive={immersive || undefined}
      className={cn(
        "relative mx-2 flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-border/70 shadow-xs data-immersive:mx-0 data-immersive:rounded-none data-immersive:border-0 data-immersive:shadow-none print:m-0 print:block print:overflow-visible print:rounded-none print:border-0 print:bg-transparent print:shadow-none",
        surface === "paper" ? "surface-page" : "bg-background",
        className,
      )}
      {...props}
    />
  );
}

// The page's scroll container — the only thing in the window that scrolls.
// `squared`: on squared paper, which scrolls along, for a page of cards (Home).
function PageBody({ className, squared = false, ...props }: React.ComponentProps<"div"> & { squared?: boolean }) {
  return (
    <div
      data-slot="page-body"
      className={cn(
        "min-h-0 flex-1 overflow-y-auto print:overflow-visible",
        squared && "paper-grid bg-local print:bg-none",
        className,
      )}
      {...props}
    />
  );
}

export { PageBody, PagePanel };
