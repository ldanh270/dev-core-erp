import { PageContainer } from "@/components/common/PageContainer"
import { PageHeader } from "@/components/common/PageHeader"
import { QueryState } from "@/components/common/QueryState"
import { cn } from "@/lib/utils"

import type { ReactNode } from "react"

export interface IDashboardLayoutProps {
  /** Page title */
  title: string
  /** Subtitle or description */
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
 * Encapsulates responsive header, loading/error fallbacks via `QueryState`, KPI stats, charts,
 * and widgets so dashboard pages render a single declarative shell without duplicating wrappers.
 */
export function DashboardLayout({
  title,
  description,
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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <PageHeader title={title} description={description} />
        {(filters || actions) && (
          <div className="flex items-center gap-3 flex-wrap">
            {filters}
            {actions}
          </div>
        )}
      </div>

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
