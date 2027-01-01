import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const coverThumbnailVariants = cva("inline-flex shrink-0 flex-col items-center gap-0.5", {
  variants: {
    size: {
      default: "w-14 [--cover-height:--spacing(10.5)] [--cover-radius:var(--radius-md)]",
      // In a one-line row.
      sm: "w-7 [--cover-height:--spacing(5)] [--cover-radius:4px] [&_svg]:size-3.5",
    },
  },
  defaultVariants: { size: "default" },
})

// What a card or row is about, at its start: an icon, or a picture that fills
// it. `stacked` adds the upper edges of two more cards behind it, for
// something that holds several (a program). `color` is any CSS color;
// `iconColor` the icon on it. Decoration: the words beside it say it too.
//
//   <CoverThumbnail color="var(--brand-sage)"><BookOpen /></CoverThumbnail>
//   <CoverThumbnail color={…} stacked><img alt="" src={…} /></CoverThumbnail>
function CoverThumbnail({
  children,
  className,
  color,
  iconColor = "var(--brand-forest)",
  size,
  stacked = false,
  style,
  ...props
}: Omit<React.ComponentProps<"span">, "color"> &
  VariantProps<typeof coverThumbnailVariants> & { color: string; iconColor?: string; stacked?: boolean }) {
  return (
    <span
      aria-hidden="true"
      data-slot="cover-thumbnail"
      className={cn(coverThumbnailVariants({ size }), className)}
      style={{ "--cover-fill": color, ...style } as React.CSSProperties}
      {...props}
    >
      {stacked && (
        <>
          <span className="h-[3px] w-[64%] rounded-t-[3px] bg-(--cover-fill) opacity-50" />
          <span className="h-[3px] w-[82%] rounded-t-[3px] bg-(--cover-fill) opacity-75" />
        </>
      )}
      <span
        className="flex h-(--cover-height) w-full items-center justify-center overflow-hidden rounded-(--cover-radius) bg-(--cover-fill) [&>img]:size-full [&>img]:object-cover [&_svg:not([class*='size-'])]:size-5"
        style={{ color: iconColor }}
      >
        {children}
      </span>
    </span>
  )
}

export { CoverThumbnail }
