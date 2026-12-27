import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { Palette } from "lucide-react"

import { cn } from "@/lib/utils"

const swatchClassName =
  "relative flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-transparent p-0.75 outline-none transition-colors"
const fillClassName = "flex size-full items-center justify-center rounded-full border border-input"

// One color of a `RadioGroup`, as a round swatch. `value` is what the group
// reports, `color` what it shows (any CSS color).
//
//   <RadioGroup className="flex-row" value={…} onValueChange={…}>
//     <RadioSwatch aria-label="Sage" color="#ced99d" value="#ced99d" />
//   </RadioGroup>
function RadioSwatch({ className, color, ...props }: Omit<RadioPrimitive.Root.Props, "color"> & { color: string }) {
  return (
    <RadioPrimitive.Root
      data-slot="radio-swatch"
      className={cn(
        swatchClassName,
        "not-data-checked:hover:border-input focus-visible:ring-3 focus-visible:ring-ring/50 data-checked:border-primary",
        className
      )}
      {...props}
    >
      <span className={fillClassName} style={{ backgroundColor: color }} />
    </RadioPrimitive.Root>
  )
}

// Any other color, beside the swatches: opens the system's color picker.
// `selected` when the color in use is this one, which it then shows.
function CustomColorSwatch({
  className,
  onValueChange,
  selected,
  value,
  ...props
}: Omit<React.ComponentProps<"input">, "onChange" | "type" | "value"> & {
  onValueChange: (color: string) => void
  selected?: boolean
  // `#rrggbb`: where the picker starts.
  value: string
}) {
  return (
    <label
      data-slot="custom-color-swatch"
      data-selected={selected || undefined}
      className={cn(
        swatchClassName,
        "not-data-selected:hover:border-input has-focus-visible:ring-3 has-focus-visible:ring-ring/50 data-selected:border-primary",
        className
      )}
    >
      <span
        className={cn(fillClassName, !selected && "border-dashed")}
        style={selected ? { backgroundColor: value } : undefined}
      >
        {!selected && <Palette aria-hidden="true" className="size-4" />}
      </span>
      <input
        className="absolute inset-0 size-full cursor-pointer opacity-0"
        onChange={(event) => onValueChange(event.target.value)}
        type="color"
        value={value}
        {...props}
      />
    </label>
  )
}

export { CustomColorSwatch, RadioSwatch }
