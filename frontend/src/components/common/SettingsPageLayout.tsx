import { PageContainer } from "@/components/common/PageContainer"
import { cn } from "@/lib/utils"

import type { ReactNode } from "react"

export interface ISettingsPageLayoutProps {
  /** Retained for backwards compatibility; page title is rendered in `HeaderBreadcrumb`. */
  title?: string
  /** Retained for backwards compatibility. */
  description?: string
  /** Retained for backwards compatibility. */
  backHref?: string
  fallbackHref?: string
  onBack?: () => void
  /** Context / Explanation side panel */
  contextPanel: ReactNode
  /** Main configuration form */
  children: ReactNode
  className?: string
}

/**
 * Standardized SettingsPageLayout component.
 * Dual-panel split layout for system configuration screens (PayrollCycle, RolePermissions).
 */
export function SettingsPageLayout({
  contextPanel,
  children,
  className,
}: ISettingsPageLayoutProps) {
  return (
    <PageContainer className={cn("pb-12", className)}>
      <div className="flex flex-col lg:flex-row rounded-card border border-border bg-card overflow-hidden shadow-sm">
        <div className="w-full lg:w-96 shrink-0 border-b lg:border-b-0 lg:border-r border-border bg-muted/20 p-card">
          {contextPanel}
        </div>

        <div className="flex-1 p-card">{children}</div>
      </div>
    </PageContainer>
  )
}
