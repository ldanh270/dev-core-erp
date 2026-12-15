import { cn } from "@/lib/utils"

import * as React from "react"

import { type VariantProps, cva } from "class-variance-authority"
import { Loader2 } from "lucide-react"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-control border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all duration-200 ease-in-out cursor-pointer outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 hover:scale-[1.02] active:scale-[0.97] active:not-aria-[haspopup]:translate-y-px motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:active:scale-100 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 disabled:active:scale-100 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/80",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:bg-transparent dark:hover:bg-input/30",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80 aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        xs: "h-control-xs gap-1 px-2.5 py-0 text-xs font-semibold leading-none has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-control-sm gap-1.5 px-3 py-0 text-xs font-semibold leading-none has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5",
        default:
          "h-control gap-2 px-4 py-0 text-sm font-semibold leading-none has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        lg: "h-control-lg gap-2.5 px-6 py-0 text-base font-semibold leading-none has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
        icon: "h-control-sm w-control-sm p-0 aspect-square flex items-center justify-center [&_svg:not([class*='size-'])]:size-4",
        "icon-xs":
          "h-6 w-6 p-0 aspect-square flex items-center justify-center [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "h-control-xs w-control-xs p-0 aspect-square flex items-center justify-center [&_svg:not([class*='size-'])]:size-3.5",
        "icon-md":
          "h-control w-control p-0 aspect-square flex items-center justify-center [&_svg:not([class*='size-'])]:size-4",
        "icon-lg":
          "h-control-lg w-control-lg p-0 aspect-square flex items-center justify-center [&_svg:not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
)

/** Props accepted by the shared `Button` primitive. */
export interface IButtonProps
  extends React.ComponentProps<"button">, VariantProps<typeof buttonVariants> {
  asChild?: boolean
  isLoading?: boolean
}

/**
 * Shared interactive button primitive implementing hover, active, focus-visible,
 * disabled, loading (`aria-busy` + double-submit guard), and reduced-motion states.
 *
 * @param props - Button variant, size, loading state, and native button attributes (`IButtonProps`).
 */
function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  isLoading = false,
  disabled,
  children,
  ...props
}: IButtonProps) {
  const Comp = asChild ? Slot.Root : "button"
  const isDisabled = Boolean(disabled || isLoading)

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      aria-busy={isLoading || undefined}
      disabled={asChild ? undefined : isDisabled}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {isLoading && <Loader2 className="animate-spin" aria-hidden="true" />}
          {children}
        </>
      )}
    </Comp>
  )
}

export { Button }
