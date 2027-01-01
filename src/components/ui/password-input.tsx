import * as React from "react"
import { Eye, EyeOff } from "lucide-react"

import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"

// A password field with a button that shows what was typed. `showLabel` and
// `hideLabel` name the button.
function PasswordInput({
  hideLabel,
  showLabel,
  size,
  variant,
  ...props
}: Omit<React.ComponentProps<typeof InputGroupInput>, "type" | "variant"> & {
  hideLabel: string
  showLabel: string
  variant?: React.ComponentProps<typeof InputGroup>["variant"]
}) {
  const [isShown, setIsShown] = React.useState(false)
  const label = isShown ? hideLabel : showLabel

  return (
    <InputGroup size={size ?? undefined} variant={variant}>
      <InputGroupInput size={size} type={isShown ? "text" : "password"} {...props} />
      <InputGroupAddon align="inline-end">
        <InputGroupButton aria-label={label} onClick={() => setIsShown(!isShown)} size="icon-sm" title={label}>
          {isShown ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}

export { PasswordInput }
