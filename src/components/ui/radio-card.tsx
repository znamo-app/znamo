import { Radio as RadioPrimitive } from "@base-ui/react/radio"

import { cn } from "@/lib/utils"

// One option of a `RadioGroup` shown as a card instead of a round button, e.g.
// a picture to pick. Give it an `aria-label` when it holds no text.
//
//   <RadioGroup value={…} onValueChange={…}>
//     <RadioCard aria-label="…" value="…"><Avatar size="fill">…</Avatar></RadioCard>
//   </RadioGroup>
function RadioCard({ className, ...props }: RadioPrimitive.Root.Props) {
  return (
    <RadioPrimitive.Root
      data-slot="radio-card"
      className={cn(
        "flex min-w-0 cursor-pointer items-center justify-center rounded-xl border-2 border-transparent bg-muted p-1.5 outline-none transition-colors not-data-checked:hover:border-input focus-visible:ring-3 focus-visible:ring-ring/50 data-checked:border-primary data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { RadioCard }
