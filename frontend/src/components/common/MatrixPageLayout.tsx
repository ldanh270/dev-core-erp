import { PageContainer } from "@/components/common/PageContainer"
import { cn } from "@/lib/utils"

import type { ReactNode } from "react"

export interface IMatrixPageLayoutProps {
  /** Retained for backwards compatibility; page title is rendered in `HeaderBreadcrumb`. */
  title?: string
  /** Retained for backwards compatibility. */
  description?: string
  /** Retained for backwards compatibility. */
  backHref?: string
  fallbackHref?: string
  onBack?: () => void
  /** Period navigation (e.g. Previous/Next Week, Month Selector) */
  periodNavigation?: ReactNode
  /** Filter and action toolbar */
  toolbar?: ReactNode
  /** Sticky Matrix/Calendar viewport content */
  children: ReactNode
  /** Status / color indicator legend */
  legend?: ReactNode
  className?: string
}

/**
 * Standardized MatrixPageLayout component.
 * Layout primitive for high-density matrix grids (Attendance, Weekly Schedules, Permission Matrices).
 */
export function MatrixPageLayout({
  periodNavigation,
  toolbar,
  children,
  legend,
  className,
}: IMatrixPageLayoutProps) {
  return (
    <PageContainer
      variant="fluid"
      className={cn("h-[calc(100vh-4rem)] overflow-hidden", className)}
    >
      {periodNavigation && (
        <div className="flex flex-wrap items-center justify-end gap-2 shrink-0">
          {periodNavigation}
        </div>
      )}

      {toolbar && <div className="shrink-0">{toolbar}</div>}

      <div className="flex-1 overflow-auto rounded-card border border-border bg-card">
        {children}
      </div>

      {legend && <div className="shrink-0 border-t border-border pt-3">{legend}</div>}
    </PageContainer>
  )
}
