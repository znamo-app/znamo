import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// A small dot asking for attention, next to a menu item, over a button's
// corner, or after an explorer item. `warning` (amber): something to do
// (e.g. "your identity isn't backed up"); `destructive` (red): something
// missing (e.g. a title not written in one of the course's languages).
// `notice` (dark orange): something new to see (e.g. on a channel).
// Decorative: say what it means in the labelled element it marks, or a tooltip.
const indicatorDotVariants = cva("inline-block shrink-0 rounded-full", {
  variants: {
    size: {
      default: "size-2 ring-2 ring-sidebar",
      // Over the corner of a picture on the page.
      lg: "size-3 ring-3 ring-background",
    },
    tone: {
      warning: "bg-warning",
      destructive: "bg-destructive",
      notice: "bg-notice",
    },
  },
  defaultVariants: { size: "default", tone: "warning" },
})

function IndicatorDot({
  className,
  size,
  tone,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof indicatorDotVariants>) {
  return (
    <span
      aria-hidden="true"
      data-slot="indicator-dot"
      className={cn(indicatorDotVariants({ size, tone }), className)}
      {...props}
    />
  )
}

export { IndicatorDot }
