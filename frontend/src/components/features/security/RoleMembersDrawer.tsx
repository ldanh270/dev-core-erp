import { StatusPill } from "@/components/common"
import { Button } from "@/components/ui/button"
import { EMPLOYEE_STATUS_VARIANTS } from "@/config/entities/employee.config"
import { TYPOGRAPHY } from "@/config/typography.config"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"
import type { IEmployee } from "@/types/employee.types"

import { AlertTriangle, Inbox, RefreshCw, User } from "lucide-react"

/**
 * Props for RoleMembersPanel component.
 */
export interface IRoleMembersPanelProps {
  members: IEmployee[]
  isLoading: boolean
  isPlaceholderData?: boolean
  isError: boolean
  onRetry: () => void
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}

function resolveEmployeeStatusVariant(
  status: string,
): "success" | "warning" | "danger" | "neutral" | "info" {
  const variant = Reflect.get(EMPLOYEE_STATUS_VARIANTS, status)
  return typeof variant === "string"
    ? (variant as "success" | "warning" | "danger" | "neutral" | "info")
    : "neutral"
}

/**
 * Reusable panel presenting paginated employees assigned to a role.
 */
export function RoleMembersPanel({
  members,
  isLoading,
  isPlaceholderData,
  isError,
  onRetry,
  currentPage,
  totalPages,
  onPageChange,
}: IRoleMembersPanelProps) {
  const { t } = useLocale()

  const getEmployeeStatusLabel = (status: string): string => {
    switch (status) {
      case "ACTIVE":
        return t("security:accessLogs.roles.members.statuses.active")
      case "INACTIVE":
        return t("security:accessLogs.roles.members.statuses.inactive")
      case "ON_LEAVE":
        return t("security:accessLogs.roles.members.statuses.onLeave")
      default:
        return t("security:accessLogs.roles.members.statuses.terminated")
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col justify-between">
      <div className="min-h-0 flex-1 overflow-y-auto focus-visible:outline-none">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <RefreshCw className="size-7 animate-spin text-muted-foreground" />
            <p className="mt-3 text-xs text-muted-foreground">
              {t("security:accessLogs.roles.members.loading")}
            </p>
          </div>
        ) : isError ? (
          <div className="rounded-xl border border-destructive/20 bg-destructive/10 p-5 py-12 text-center">
            <AlertTriangle className="mx-auto mb-2 size-8 text-destructive" />
            <h4 className="text-sm font-bold text-destructive">
              {t("security:accessLogs.roles.members.errorTitle")}
            </h4>
            <p className={cn(TYPOGRAPHY.CELL_SECONDARY, "mt-1")}>
              {t("security:accessLogs.roles.members.errorDescription")}
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3 h-8 rounded-full text-xs"
              onClick={onRetry}
            >
              {t("security:accessLogs.common.retry")}
            </Button>
          </div>
        ) : members.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border p-6 py-16 text-center">
            <div className="mb-3 rounded-full bg-secondary p-3 text-muted-foreground">
              <Inbox className="size-6" />
            </div>
            <h4 className="text-sm font-bold text-foreground">
              {t("security:accessLogs.roles.members.emptyTitle")}
            </h4>
            <p className={cn(TYPOGRAPHY.CELL_SECONDARY, "mt-1")}>
              {t("security:accessLogs.roles.members.emptyDescription")}
            </p>
          </div>
        ) : (
          <div
            className={cn(
              "space-y-3 transition-opacity duration-150",
              isPlaceholderData && "opacity-60",
            )}
          >
            {members.map((employee) => (
              <div
                key={employee.id}
                className="flex items-center justify-between rounded-xl border border-border/80 bg-muted/5 p-3.5 transition-colors hover:bg-muted/15"
              >
                <div className="flex items-center gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted text-muted-foreground">
                    {employee.avatar?.url ? (
                      <img
                        src={employee.avatar.url}
                        alt={employee.fullName}
                        className="size-full object-cover"
                      />
                    ) : (
                      <User size={15} strokeWidth={1.5} />
                    )}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs/snug font-bold text-foreground">
                      {employee.fullName}
                    </span>
                    <span className="font-mono text-[10px] leading-none text-muted-foreground">
                      {employee.username}
                    </span>
                  </div>
                </div>

                <StatusPill
                  label={getEmployeeStatusLabel(employee.status)}
                  variant={resolveEmployeeStatusVariant(employee.status)}
                  className="text-[10px]"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="mt-4 flex shrink-0 items-center justify-between border-t border-border pt-4">
          <span className="text-[11px] text-muted-foreground">
            {t("security:accessLogs.common.page")}{" "}
            <span className="font-semibold text-foreground">{currentPage}</span> / {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="rounded-full px-3 text-[11px] font-semibold"
              disabled={currentPage === 1}
              onClick={() => {
                onPageChange(Math.max(1, currentPage - 1))
              }}
            >
              {t("security:accessLogs.common.previous")}
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="rounded-full px-3 text-[11px] font-semibold"
              disabled={currentPage === totalPages}
              onClick={() => {
                onPageChange(Math.min(totalPages, currentPage + 1))
              }}
            >
              {t("security:accessLogs.common.next")}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
