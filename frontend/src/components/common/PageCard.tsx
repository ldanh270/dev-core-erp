import { cn } from "@/lib/utils"

import type { HTMLAttributes, ReactNode } from "react"

import { type VariantProps, cva } from "class-variance-authority"

import { type ISectionHeaderLinkAction, SectionHeader } from "./SectionHeader"

const pageCardVariants = cva("rounded-card bg-card", {
  variants: {
    padding: {
      none: "p-0",
      sm: "p-card-sm",
      md: "p-card",
      lg: "p-card-lg",
    },
    noBorder: {
      true: "",
      false: "border border-border/80",
    },
  },
  defaultVariants: {
    padding: "md",
    noBorder: false,
  },
})

const cardBodyPaddingVariants = cva("min-w-0 flex-1", {
  variants: {
    padding: {
      none: "p-0",
      sm: "p-card-sm",
      md: "p-card",
      lg: "p-card-lg",
    },
  },
  defaultVariants: {
    padding: "md",
  },
})

/**
 * Resolves horizontal header padding aligned with the card's body padding variant.
 *
 * @param padding - Configured `PageCard` padding size variant.
 * @returns Tailwind padding utility string for the header bar wrapper.
 */
function getHeaderPaddingClass(padding: IPageCardProps["padding"]): string {
  if (padding === "lg") return "px-card-lg py-3"
  if (padding === "md") return "px-card py-3"
  return "px-card-sm py-3"
}

/** Props accepted by `PageCard`. */
export interface IPageCardProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "title">, VariantProps<typeof pageCardVariants> {
  children: ReactNode
  /** When set, automatically renders a unified `SectionHeader` bar above the card body. */
  title?: string
  /** Optional item count rendered as a muted pill beside `title`. */
  count?: number | string
  /** Optional plain-text subtitle rendered beneath `title`. */
  description?: string
  /** Declarative navigation link rendered on the trailing side of the header. */
  headerActionLink?: ISectionHeaderLinkAction
  /** Custom trailing control slot for interactive widgets (e.g. date picker, live clock). */
  headerAction?: ReactNode
  /** Hides the divider line beneath the auto-rendered header bar. */
  hideHeaderDivider?: boolean
  /** Additional classes applied to the header wrapper when a header is rendered. */
  headerClassName?: string
  /** Additional classes applied to the body wrapper when a header is rendered. */
  bodyClassName?: string
}

/**
 * PageCard — Standard card container used across all pages.
 * Enforces rounded-xl (12px), bg-card, standardized border, and an optional unified
 * `SectionHeader` bar with a consistent divider when `title` (or header action props) are passed.
 */
export function PageCard({
  children,
  className,
  padding,
  noBorder,
  title,
  count,
  description,
  headerActionLink,
  headerAction,
  hideHeaderDivider = false,
  headerClassName,
  bodyClassName,
  ...props
}: IPageCardProps) {
  const hasHeader = Boolean(title || headerAction || headerActionLink)

  if (!hasHeader) {
    return (
      <div className={cn(pageCardVariants({ padding, noBorder }), className)} {...props}>
        {children}
      </div>
    )
  }

  return (
    <div
      className={cn(pageCardVariants({ padding: "none", noBorder }), "flex flex-col", className)}
      {...props}
    >
      <div
        className={cn(
          "shrink-0 rounded-t-card bg-card",
          getHeaderPaddingClass(padding),
          !hideHeaderDivider && "border-b border-border/70",
          headerClassName,
        )}
      >
        <SectionHeader
          title={title ?? ""}
          count={count}
          description={description}
          actionLink={headerActionLink}
          action={headerAction}
          hideDivider
          className="mb-0"
        />
      </div>
      <div className={cn(cardBodyPaddingVariants({ padding }), bodyClassName)}>{children}</div>
    </div>
  )
}
