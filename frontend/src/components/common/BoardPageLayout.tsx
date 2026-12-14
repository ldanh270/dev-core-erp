import { PageContainer } from "@/components/common/PageContainer"
import { cn } from "@/lib/utils"

import type { ReactNode } from "react"

export interface IBoardPageLayoutProps {
  /** Retained for backwards compatibility; page title is rendered in `HeaderBreadcrumb`. */
  title?: string
  /** Retained for backwards compatibility. */
  description?: string
  /** Toolbar filters (assignee, project, status) */
  filters?: ReactNode
  /** Action buttons */
  actions?: ReactNode
  /** Kanban / capacity columns horizontally scrollable */
  children: ReactNode
  className?: string
}

/**
 * Standardized BoardPageLayout component.
 * Horizontal scrolling layout primitive for Kanban and Resource Capacity Boards.
 */
export function BoardPageLayout({ filters, actions, children, className }: IBoardPageLayoutProps) {
  return (
    <PageContainer
      className={cn("flex flex-col h-[calc(100vh-4rem)] overflow-hidden gap-4 pb-4", className)}
    >
      {(filters || actions) && (
        <div className="flex items-center justify-end gap-3 flex-wrap shrink-0">
          {filters}
          {actions}
        </div>
      )}

      <div className="flex-1 overflow-x-auto overflow-y-hidden">{children}</div>
    </PageContainer>
  )
}
