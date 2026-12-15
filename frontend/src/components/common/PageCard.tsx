import { cn } from "@/lib/utils"

import type { HTMLAttributes, ReactNode } from "react"

import { type VariantProps, cva } from "class-variance-authority"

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

export interface IPageCardProps
  extends HTMLAttributes<HTMLDivElement>, VariantProps<typeof pageCardVariants> {
  children: ReactNode
}

/**
 * PageCard — Standard card container used across all pages.
 * Enforces rounded-xl (12px), bg-card, and standardized concentric border.
 * Uses CVA to prevent object injection sink vulnerabilities.
 */
export function PageCard({ children, className, padding, noBorder, ...props }: IPageCardProps) {
  return (
    <div className={cn(pageCardVariants({ padding, noBorder }), className)} {...props}>
      {children}
    </div>
  )
}
