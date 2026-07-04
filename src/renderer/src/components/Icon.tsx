import { HugeiconsIcon } from '@hugeicons/react'
import type { IconSvgElement } from '@hugeicons/react'

interface Props {
  icon: IconSvgElement
  size?: number
  className?: string
  strokeWidth?: number
}

/** Thin wrapper around Hugeicons that inherits color via currentColor. */
export default function Icon({ icon, size = 18, className, strokeWidth = 1.8 }: Props): JSX.Element {
  return (
    <HugeiconsIcon
      icon={icon}
      size={size}
      className={className}
      color="currentColor"
      strokeWidth={strokeWidth}
    />
  )
}
