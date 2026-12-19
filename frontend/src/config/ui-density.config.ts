/**
 * UI Density & Control Sizing Configuration (Apple HIG & The Pill Rule)
 * Single Source of Truth for interactive control heights, paddings, typography, and border radius.
 */

export const CONTROL_SIZES = {
  /**
   * sm: Compact controls (Toolbar compact filter, pagination size selector, compact table buttons)
   * Pixel-exact 32px height via `--spacing-control-sm` (`h-control-sm`).
   */
  sm: "h-control-sm px-3 py-0 text-xs font-medium leading-none rounded-control",

  /**
   * default: Standard interactive controls (Search inputs, selects, date pickers, action buttons)
   * Pixel-exact 40px height via `--spacing-control` (`h-control`).
   */
  default: "h-control px-4 py-0 text-sm font-medium leading-none rounded-control",

  /**
   * lg: Prominent hero controls
   * Pixel-exact 48px height via `--spacing-control-lg` (`h-control-lg`).
   */
  lg: "h-control-lg px-5 py-0 text-base font-medium leading-none rounded-control",
} as const

export type ControlSize = keyof typeof CONTROL_SIZES

export const CONTROL_HEIGHTS: Record<ControlSize, string> = {
  sm: "h-control-sm",
  default: "h-control",
  lg: "h-control-lg",
}

/**
 * Type-safe helper to retrieve control classes without triggering object-injection linter warnings.
 */
export function getControlSizeClass(size?: ControlSize): string {
  switch (size) {
    case "sm":
      return CONTROL_SIZES.sm
    case "lg":
      return CONTROL_SIZES.lg
    case "default":
    default:
      return CONTROL_SIZES.default
  }
}
