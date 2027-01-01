import * as React from "react"

import { cn } from "@/lib/utils"

// The small heading above a part of a page that holds several (Home's
// Channels and My courses).
function SectionLabel({ className, ...props }: React.ComponentProps<"h2">) {
  return (
    <h2
      data-slot="section-label"
      className={cn("text-[0.8rem]/5 font-semibold text-muted-foreground", className)}
      {...props}
    />
  )
}

export { SectionLabel }
