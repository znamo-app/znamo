import * as React from "react"

import { cn } from "@/lib/utils"

// Squared paper behind a screen that is mostly empty space around a card (the
// profile picker, onboarding), as on the website. Not for working screens:
// the lines compete with lessons, tables and exercises.
function PaperBackdrop({ className, ...props }: React.ComponentProps<"main">) {
  return (
    <main
      data-slot="paper-backdrop"
      className={cn("surface-page paper-grid min-h-0 flex-1 overflow-y-auto", className)}
      {...props}
    />
  )
}

export { PaperBackdrop }
