import * as React from "react"

import { cn } from "@/lib/utils"

// A large card in two parts: a dark green side with one picture, and the
// content beside it. On narrow windows the picture goes on top.
//
//   <SplitCard>
//     <SplitCardMedia><Logo size="xl" variant="shapes" /></SplitCardMedia>
//     <SplitCardContent>
//       <SplitCardHeader>…</SplitCardHeader>
//       <CardTitle render={<h1 />} size="xl">…</CardTitle>
//       …
//       <SplitCardFooter><Button size="xl">…</Button></SplitCardFooter>
//     </SplitCardContent>
//   </SplitCard>
function SplitCard({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="split-card"
      className={cn(
        "flex w-full max-w-240 flex-col overflow-hidden rounded-2xl bg-card text-card-foreground ring-1 ring-foreground/10 md:min-h-130 md:flex-row",
        className
      )}
      {...props}
    />
  )
}

// The picture's side: the brand's green in light and dark mode alike.
function SplitCardMedia({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="split-card-media"
      className={cn(
        "flex shrink-0 flex-col items-center justify-center gap-4 bg-brand-forest p-6 text-center text-lg font-semibold text-brand-paper md:w-[44%] md:gap-6 md:p-10",
        className
      )}
      {...props}
    />
  )
}

function SplitCardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="split-card-content"
      className={cn("flex min-w-0 flex-1 flex-col gap-6 p-6 md:px-9 md:pt-7 md:pb-9", className)}
      {...props}
    />
  )
}

// The row above the title: where the reader is at the start, a control at the end.
function SplitCardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="split-card-header"
      className={cn("flex min-h-9 flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

// The buttons, at the card's lower edge however little there is above.
function SplitCardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="split-card-footer"
      className={cn("mt-auto flex flex-wrap items-center gap-3", className)}
      {...props}
    />
  )
}

export { SplitCard, SplitCardContent, SplitCardFooter, SplitCardHeader, SplitCardMedia }
