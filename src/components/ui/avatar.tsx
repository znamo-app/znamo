import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const avatarVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center overflow-hidden bg-muted",
  {
    variants: {
      shape: {
        circle: "rounded-full",
        // A program's logo: circles are for people and channels.
        square: "rounded-sm",
      },
      // A hairline around it, for a color that may be the surface's own.
      outlined: { false: "", true: "ring-1 ring-foreground/15" },
      size: {
        // In place of an icon, e.g. in the sidebar.
        xs: "size-5.5",
        // Beside a line of text.
        sm: "size-7",
        default: "size-10",
        // Above its name, in a row of them.
        md: "size-15",
        lg: "size-28",
        // The one picture of a page's side panel; smaller on narrow windows.
        xl: "size-32 md:size-64",
        // As wide as what it sits in, e.g. a `RadioCard`.
        fill: "aspect-square w-full",
      },
    },
    defaultVariants: { outlined: false, shape: "circle", size: "default" },
  }
)

// A person's picture in a circle. `color` is the circle's color, any CSS color
// (a theme token such as `var(--brand-sage)`, or one the person picked):
//
//   <Avatar color="var(--brand-sage)" size="lg"><AvatarFigure src={…} /></Avatar>
//
// It's decoration beside a name; where it stands alone, name the control
// around it (`aria-label`).
function Avatar({
  className,
  color,
  outlined,
  shape,
  size,
  style,
  ...props
}: Omit<React.ComponentProps<"span">, "color"> & VariantProps<typeof avatarVariants> & { color?: string }) {
  return (
    <span
      data-slot="avatar"
      className={cn(avatarVariants({ outlined, shape, size }), className)}
      style={{ backgroundColor: color, ...style }}
      {...props}
    />
  )
}

// A cut-out character standing on the circle's lower edge, the color around
// it. The picture is a square with the character centered, touching its sides
// and bottom, so every one sits the same.
function AvatarFigure({ alt = "", className, ...props }: React.ComponentProps<"img">) {
  return (
    <img
      alt={alt}
      data-slot="avatar-figure"
      className={cn("size-full object-contain object-bottom px-[8%] pt-[8%]", className)}
      {...props}
    />
  )
}

// A photo or drawing that fills the whole circle.
function AvatarPicture({ alt = "", className, ...props }: React.ComponentProps<"img">) {
  return <img alt={alt} data-slot="avatar-picture" className={cn("size-full object-cover", className)} {...props} />
}

// One or two letters instead of a picture, sized to the circle.
function AvatarInitials({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span aria-hidden="true" className="@container flex size-full items-center justify-center">
      <span
        data-slot="avatar-initials"
        className={cn("font-heading text-[40cqw]/none font-bold", className)}
        {...props}
      />
    </span>
  )
}

// A ring turning around an avatar while something of that person's opens.
function AvatarBusyRing({ busy, className, children, ...props }: React.ComponentProps<"span"> & { busy: boolean }) {
  return (
    <span data-slot="avatar-busy-ring" className={cn("relative inline-flex shrink-0", className)} {...props}>
      {children}
      {busy && (
        <span
          aria-hidden="true"
          className="absolute -inset-2 animate-spin rounded-full border-4 border-primary/15 border-t-primary motion-reduce:animate-pulse"
        />
      )}
    </span>
  )
}

export { Avatar, AvatarBusyRing, AvatarFigure, AvatarInitials, AvatarPicture }
