import * as React from "react"

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

// The full text of something that may be cut short with "…", on hover and on
// keyboard focus, and only while it really is cut short:
//
//   <OverflowTooltip content={title} render={<Link …>}>
//     <span className="truncate">{title}</span>
//   </OverflowTooltip>
//
// The trigger takes over the element's `data-slot`. Where a parent styles
// itself by it (`CardLink`, `ListRowLink`), write it on the element again.
function OverflowTooltip({
  children,
  content,
  render,
  side,
}: {
  children: React.ReactNode
  content: React.ReactNode
  render: React.ReactElement
  side?: React.ComponentProps<typeof TooltipContent>["side"]
}) {
  const [isOpen, setIsOpen] = React.useState(false)
  const triggerRef = React.useRef<HTMLButtonElement>(null)

  return (
    <Tooltip onOpenChange={(next) => setIsOpen(next && isCutShort(triggerRef.current))} open={isOpen}>
      <TooltipTrigger ref={triggerRef} render={render}>
        {children}
      </TooltipTrigger>
      <TooltipContent side={side}>
        <span className="min-w-0 wrap-anywhere">{content}</span>
      </TooltipContent>
    </Tooltip>
  )
}

// One line ending in "…" (`truncate`) is wider than its box, several
// (`line-clamp-*`) are taller.
function isCutShort(element: HTMLElement | null): boolean {
  if (!element) return false
  return [element, ...element.querySelectorAll<HTMLElement>("*")].some((part) => {
    const { textOverflow, webkitLineClamp } = getComputedStyle(part)
    return (
      (textOverflow === "ellipsis" && part.scrollWidth > part.clientWidth) ||
      (webkitLineClamp !== "none" && part.scrollHeight > part.clientHeight)
    )
  })
}

export { OverflowTooltip }
