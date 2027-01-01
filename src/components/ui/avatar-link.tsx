import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"

import { cn } from "@/lib/utils"
import { IndicatorDot } from "@/components/ui/indicator-dot"

// Round pictures in a row, each with its name below, that open something (the
// channels on Home). Names take two lines at most:
//
//   <AvatarLinkRow>
//     <AvatarLink render={<Link to={…} />}>
//       <AvatarLinkPicture isNew><ChannelAvatar size="md" … /></AvatarLinkPicture>
//       <AvatarLinkName isNew>{name}</AvatarLinkName>
//     </AvatarLink>
//   </AvatarLinkRow>
function AvatarLinkRow({ className, ...props }: React.ComponentProps<"div">) {
  // Pulled out by the links' own padding, so the pictures start at the edge.
  return <div data-slot="avatar-link-row" className={cn("-mx-4.5 flex flex-wrap gap-2", className)} {...props} />
}

function AvatarLink({ className, render, ...props }: useRender.ComponentProps<"a">) {
  return useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      {
        className: cn(
          "flex w-24 flex-col items-center gap-2 rounded-xl px-1 py-1.5 text-center text-[0.8rem]/[1.2rem] text-foreground outline-none transition-colors hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring in-data-popup-open:bg-muted/60",
          className
        ),
      },
      props
    ),
    state: { slot: "avatar-link" },
  })
}

// `isNew`: a dot over the picture's corner. Say it in the link's label too.
function AvatarLinkPicture({
  children,
  className,
  isNew = false,
  ...props
}: React.ComponentProps<"span"> & { isNew?: boolean }) {
  return (
    <span data-slot="avatar-link-picture" className={cn("relative inline-flex", className)} {...props}>
      {children}
      {isNew && <IndicatorDot className="absolute top-0.5 right-0.5" size="lg" tone="notice" />}
    </span>
  )
}

function AvatarLinkName({ className, isNew = false, ...props }: React.ComponentProps<"span"> & { isNew?: boolean }) {
  return (
    <span
      data-slot="avatar-link-name"
      className={cn("line-clamp-2 max-w-full wrap-anywhere", isNew ? "font-semibold" : "font-medium", className)}
      {...props}
    />
  )
}

export { AvatarLink, AvatarLinkName, AvatarLinkPicture, AvatarLinkRow }
