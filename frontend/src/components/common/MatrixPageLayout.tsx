import { BackButton } from "@/components/common/BackButton"
import { PageContainer } from "@/components/common/PageContainer"
import { cn } from "@/lib/utils"

import type { ReactNode } from "react"

export interface IMatrixPageLayoutProps {
  /** Retained for backwards compatibility; page title is rendered in `HeaderBreadcrumb`. */
  title?: string
  /** Retained for backwards compatibility. */
  description?: string
  /** Optional back navigation */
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
  backHref,
  fallbackHref,
  onBack,
  periodNavigation,
  toolbar,
  children,
  legend,
  className,
}: IMatrixPageLayoutProps) {
  const showBack = Boolean(backHref || onBack)

  return (
    <PageContainer
      className={cn("flex flex-col h-[calc(100vh-4rem)] overflow-hidden gap-4", className)}
    >
      {(showBack || periodNavigation) && (
        <div
          className={cn(
            "flex flex-wrap items-center gap-4 shrink-0",
            showBack ? "justify-between" : "justify-end",
          )}
        >
          {showBack && (
            <BackButton backHref={backHref} fallbackHref={fallbackHref} onBack={onBack} />
          )}
          {periodNavigation && <div className="flex items-center gap-2">{periodNavigation}</div>}
        </div>
      )}

      {toolbar && <div className="shrink-0">{toolbar}</div>}

      <div className="flex-1 overflow-auto rounded-xl border border-border bg-card">{children}</div>

      {legend && <div className="shrink-0 border-t border-border pt-3">{legend}</div>}
    </PageContainer>
  )
}
