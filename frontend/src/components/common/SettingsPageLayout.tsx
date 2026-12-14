import { BackButton } from "@/components/common/BackButton"
import { PageContainer } from "@/components/common/PageContainer"
import { cn } from "@/lib/utils"

import type { ReactNode } from "react"

export interface ISettingsPageLayoutProps {
  /** Retained for backwards compatibility; page title is rendered in `HeaderBreadcrumb`. */
  title?: string
  /** Retained for backwards compatibility. */
  description?: string
  /** Back navigation */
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
  backHref,
  fallbackHref,
  onBack,
  contextPanel,
  children,
  className,
}: ISettingsPageLayoutProps) {
  return (
    <PageContainer className={cn("space-y-6 pb-12", className)}>
      {(backHref || onBack) && (
        <div className="flex items-center">
          <BackButton backHref={backHref} fallbackHref={fallbackHref} onBack={onBack} />
        </div>
      )}

      <div className="flex flex-col lg:flex-row rounded-xl border border-border bg-card overflow-hidden shadow-sm">
        <div className="w-full lg:w-96 shrink-0 border-b lg:border-b-0 lg:border-r border-border bg-muted/20 p-6 md:p-8">
          {contextPanel}
        </div>

        <div className="flex-1 p-6 md:p-8">{children}</div>
      </div>
    </PageContainer>
  )
}
