import { cn } from "@/lib/utils"

import type { ReactNode } from "react"

import { type VariantProps, cva } from "class-variance-authority"

const pageContainerVariants = cva("w-full flex flex-col min-w-0", {
  variants: {
    variant: {
      // Standard layout for general dashboard and analytics pages
      default: "w-full px-page-x py-page-y gap-section",

      // Viewport-locked layout for data tables (matches attendance matrix pattern)
      // Locks viewport height on desktop, eliminates window-level scrolling
      table:
        "w-full px-page-x py-page-y flex-1 h-full min-h-0 max-h-full flex flex-col overflow-hidden gap-section",

      // Focused center layout for forms, wizards, and profile detail flows
      centered: "max-w-4xl mx-auto px-page-x py-page-y gap-section",

      // Full-width/height canvas for horizontal drag boards (Kanban, Gantt, Timesheet)
      fluid: "w-full px-page-x py-page-y gap-section h-full flex flex-col min-w-0",
    },
  },
  defaultVariants: {
    variant: "default",
  },
})

export type PageContainerVariant = NonNullable<
  VariantProps<typeof pageContainerVariants>["variant"]
>

export interface IPageContainerProps extends VariantProps<typeof pageContainerVariants> {
  children: ReactNode
  className?: string
}

/**
 * PageContainer — Single Source of Truth for macro page layout and padding.
 * Ensures consistent horizontal alignment with the main Header (px-4 md:px-6),
 * locks viewport height on desktop data tables to guarantee internal scrolling,
 * and maintains token-based spacing across breakpoints.
 */
export function PageContainer({ children, variant, className }: IPageContainerProps) {
  return <div className={cn(pageContainerVariants({ variant }), className)}>{children}</div>
}
