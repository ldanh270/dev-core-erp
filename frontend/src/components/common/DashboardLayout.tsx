import { PageContainer } from "@/components/common/PageContainer"
import { QueryState } from "@/components/common/QueryState"
import { cn } from "@/lib/utils"

import type { ReactNode } from "react"

export interface IDashboardLayoutProps {
  /** Retained for backwards compatibility; page title is rendered in `HeaderBreadcrumb`. */
  title?: string
  /** Retained for backwards compatibility. */
  description?: string
  /** Toolbar filters (e.g. DateRangePicker, Dropdowns) */
  filters?: ReactNode
  /** Primary / secondary actions (Export, Create button) */
  actions?: ReactNode
  /** Top KPI stats section (e.g. StatRow / summary cards) */
  statsSection?: ReactNode
  /** Optional analytics / charts grid */
  chartsSection?: ReactNode
  /** Main widgets or detailed tables */
  children?: ReactNode
  /** When true, renders `loadingFallback` in place of dashboard body sections. */
  isLoading?: boolean
  /** When true (and not loading), renders `errorFallback` in place of dashboard body sections. */
  isError?: boolean
  /** Optional retry handler forwarded to the default `ErrorState`. */
  onRetry?: () => void
  /** Custom skeleton/spinner rendered while `isLoading` is true. */
  loadingFallback?: ReactNode
  /** Custom error state rendered while `isError` is true. */
  errorFallback?: ReactNode
  className?: string
}

/**
 * Standardized DashboardLayout component.
 * Renders optional top controls, unified loading/error states via `QueryState`, KPI stats,
 * charts, and widgets without duplicating the top breadcrumb heading.
 */
export function DashboardLayout({
  filters,
  actions,
  statsSection,
  chartsSection,
  children,
  isLoading = false,
  isError = false,
  onRetry,
  loadingFallback,
  errorFallback,
  className,
}: IDashboardLayoutProps) {
  return (
    <PageContainer className={cn("space-y-6 pb-12", className)}>
      {(filters || actions) && (
        <div className="flex items-center justify-end gap-3 flex-wrap">
          {filters}
          {actions}
        </div>
      )}

      <QueryState
        isLoading={isLoading}
        isError={isError}
        onRetry={onRetry}
        loadingFallback={loadingFallback}
        errorFallback={errorFallback}
      >
        {statsSection && <div className="w-full">{statsSection}</div>}
        {chartsSection && <div className="w-full">{chartsSection}</div>}
        {children && <div className="w-full space-y-6">{children}</div>}
      </QueryState>
    </PageContainer>
  )
}
