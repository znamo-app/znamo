import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const logoVariants = cva("block shrink-0", {
  variants: {
    size: {
      default: "size-16",
      xl: "size-28 md:size-60",
    },
  },
  defaultVariants: { size: "default" },
})

// Znamo's logo: four shapes, always together and in these colors. `tile` is
// the app icon, on its dark green square; `shapes` leaves the square out, for
// a surface that is that green already.
function Logo({
  className,
  size,
  variant = "tile",
  ...props
}: React.ComponentProps<"svg"> & VariantProps<typeof logoVariants> & { variant?: "tile" | "shapes" }) {
  return (
    <svg
      aria-hidden="true"
      data-slot="logo"
      viewBox={variant === "tile" ? "0 0 100 100" : "15 15 70 70"}
      className={cn(logoVariants({ size }), className)}
      {...props}
    >
      {variant === "tile" && <rect className="fill-brand-forest" height="100" rx="24" width="100" />}
      <circle className="fill-brand-sage" cx="32" cy="32" r="16" />
      <path className="fill-brand-apricot" d="M68 16 84 48H52Z" />
      <rect className="fill-brand-cornflower" height="32" rx="8" width="32" x="16" y="52" />
      <circle className="stroke-brand-paper" cx="68" cy="68" fill="none" r="11.5" strokeWidth="9" />
    </svg>
  )
}

// The name as the brand writes it, in the text color around it.
function Wordmark({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="wordmark"
      className={cn("font-heading text-4xl/none font-extrabold tracking-tighter md:text-6xl/none", className)}
      {...props}
    >
      znamo.
    </span>
  )
}

export { Logo, Wordmark }
