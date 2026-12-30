import * as React from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const actionCardVariants = cva(
  "group/action-card flex min-w-0 cursor-pointer rounded-xl border bg-card text-card-foreground outline-none transition-colors hover:border-primary/50 hover:bg-muted/60 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      // A row with its text beside the picture, or a tile with it below.
      orientation: {
        horizontal: "items-center gap-4 p-4 text-left",
        vertical: "flex-col items-center gap-3 px-3 pt-5 pb-4 text-center",
      },
      variant: {
        default: "",
        // Makes something new, beside cards for what's there already.
        dashed: "border-dashed border-muted-foreground bg-sidebar",
      },
    },
    defaultVariants: { orientation: "horizontal", variant: "default" },
  }
)

// A whole card that is one button: a choice that takes you on (a role, a
// profile). For picking one of several and confirming, use `RadioCard`.
//
//   <ActionCard onClick={…}>
//     <ActionCardIcon color="var(--brand-sage)"><GraduationCap /></ActionCardIcon>
//     <ActionCardContent>
//       <ActionCardTitle>…</ActionCardTitle>
//       <ActionCardDescription>…</ActionCardDescription>
//     </ActionCardContent>
//   </ActionCard>
function ActionCard({
  className,
  orientation,
  variant,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof actionCardVariants>) {
  return (
    <ButtonPrimitive
      data-slot="action-card"
      className={cn(actionCardVariants({ orientation, variant }), className)}
      {...props}
    />
  )
}

// An icon on a colored square. `color` is a light one in both modes (a
// `--brand-*` token): the icon on it is dark green.
function ActionCardIcon({
  className,
  color,
  style,
  ...props
}: Omit<React.ComponentProps<"span">, "color"> & { color?: string }) {
  return (
    <span
      aria-hidden="true"
      data-slot="action-card-icon"
      className={cn(
        "flex size-14 shrink-0 items-center justify-center rounded-xl text-brand-forest [&_svg:not([class*='size-'])]:size-7",
        className
      )}
      style={{ backgroundColor: color, ...style }}
      {...props}
    />
  )
}

function ActionCardContent({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="action-card-content" className={cn("flex min-w-0 flex-col gap-0.5", className)} {...props} />
}

function ActionCardTitle({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="action-card-title"
      className={cn("max-w-full truncate font-heading text-base font-bold", className)}
      {...props}
    />
  )
}

function ActionCardDescription({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span data-slot="action-card-description" className={cn("text-sm text-muted-foreground", className)} {...props} />
  )
}

export { ActionCard, ActionCardContent, ActionCardDescription, ActionCardIcon, ActionCardTitle }
