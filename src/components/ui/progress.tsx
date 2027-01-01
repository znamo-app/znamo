"use client"

import { useId } from "react"

import { Progress as ProgressPrimitive } from "@base-ui/react/progress"

import { cn } from "@/lib/utils"

function Progress({ className, ...props }: ProgressPrimitive.Root.Props) {
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      className={cn("relative", className)}
      {...props}
    >
      <ProgressPrimitive.Track
        data-slot="progress-track"
        className="block h-2 w-full overflow-hidden rounded-full bg-muted"
      >
        <ProgressPrimitive.Indicator
          data-slot="progress-indicator"
          className="block h-full rounded-full bg-primary transition-[width]"
        />
      </ProgressPrimitive.Track>
    </ProgressPrimitive.Root>
  )
}

// What the bar shows, in words above it. The label's box ends at its letters,
// so beside a button the two are centered by what's visible.
function LabeledProgress({
  className,
  label,
  value,
}: {
  className?: string
  label: string
  value: number
}) {
  const labelId = useId()

  return (
    <div className={cn("flex flex-col gap-2", className)} data-slot="labeled-progress">
      <span className="text-sm text-muted-foreground [text-box:trim-both_cap_alphabetic]" id={labelId}>
        {label}
      </span>
      <Progress aria-labelledby={labelId} value={value} />
    </div>
  )
}

export { LabeledProgress, Progress }
