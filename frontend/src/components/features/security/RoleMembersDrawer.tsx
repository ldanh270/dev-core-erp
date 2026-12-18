import { AppDrawer, StatusPill } from "@/components/common"
import { Button } from "@/components/ui/button"
import { EMPLOYEE_STATUS_VARIANTS, ROLE_LABELS } from "@/config/entities/employee.config"
import { TYPOGRAPHY } from "@/config/typography.config"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"
import type { IEmployee } from "@/types/employee.types"
import type { IRole } from "@/types/security.types"

import { AlertTriangle, FolderLock, Inbox, RefreshCw, User } from "lucide-react"

/**
 * Props for RoleMembersDrawer component.
 */
export interface IRoleMembersDrawerProps {
  selectedRole: IRole | null
  onClose: () => void
  members: IEmployee[]
  isLoading: boolean
  isPlaceholderData?: boolean
  isError: boolean
  onRetry: () => void
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}

function resolveRoleTitle(roleName: string): string {
  const localized = Reflect.get(ROLE_LABELS, roleName)
  return typeof localized === "string" ? localized : roleName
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
 * Drawer presenting paginated list of employees assigned to a specific role.
 */
export function RoleMembersDrawer({
  selectedRole,
  onClose,
  members,
  isLoading,
  isPlaceholderData,
  isError,
  onRetry,
  currentPage,
  totalPages,
  onPageChange,
}: IRoleMembersDrawerProps) {
  const { t } = useLocale()
  const roleTitle = selectedRole ? resolveRoleTitle(selectedRole.name) : ""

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
    <AppDrawer isOpen={!!selectedRole} onClose={onClose} widthClassName="w-full sm:max-w-[32rem]">
      <div className="p-6 h-full flex flex-col justify-between">
        <div className="flex-1 flex flex-col min-h-0">
          <div className="mb-6 pt-6">
            <div className="flex items-center gap-2 mb-1">
              <FolderLock className="h-5 w-5 text-primary" />
              <h2 className={cn(TYPOGRAPHY.MODAL_TITLE, "text-foreground")}>
                {t("security:accessLogs.roles.members.drawerTitle", { role: roleTitle })}
              </h2>
            </div>
            <p className={cn(TYPOGRAPHY.MODAL_DESCRIPTION, "mt-1")}>
              {selectedRole?.description || t("security:accessLogs.common.noDescription")}
            </p>
          </div>

          <div className="flex-1 overflow-y-auto min-h-0 focus-visible:outline-none">
            {isLoading || isPlaceholderData ? (
              <div className="py-12 flex flex-col items-center justify-center">
                <RefreshCw className="h-7 w-7 animate-spin text-muted-foreground" />
                <p className="text-xs text-muted-foreground mt-3">
                  {t("security:accessLogs.roles.members.loading")}
                </p>
              </div>
            ) : isError ? (
              <div className="py-12 text-center bg-destructive/10 border border-destructive/20 rounded-xl p-5">
                <AlertTriangle className="h-8 w-8 text-destructive mx-auto mb-2" />
                <h4 className="text-sm font-bold text-destructive">
                  {t("security:accessLogs.roles.members.errorTitle")}
                </h4>
                <p className={cn(TYPOGRAPHY.CELL_SECONDARY, "mt-1")}>
                  {t("security:accessLogs.roles.members.errorDescription")}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3 h-8 text-xs rounded-full"
                  onClick={onRetry}
                >
                  {t("security:accessLogs.common.retry")}
                </Button>
              </div>
            ) : members.length === 0 ? (
              <div className="py-16 text-center border border-dashed border-border rounded-xl p-6 flex flex-col items-center justify-center">
                <div className="rounded-full bg-secondary p-3 mb-3 text-muted-foreground">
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
              <div className="space-y-3">
                {members.map((employee) => (
                  <div
                    key={employee.id}
                    className="p-3.5 border border-border/80 rounded-xl bg-muted/5 flex items-center justify-between hover:bg-muted/15 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-muted-foreground overflow-hidden shrink-0 border border-border">
                        {employee.avatar?.url ? (
                          <img
                            src={employee.avatar.url}
                            alt={employee.fullName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <User size={15} strokeWidth={1.5} />
                        )}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-foreground leading-snug">
                          {employee.fullName}
                        </span>
                        <span className="text-[10px] text-muted-foreground font-mono leading-none">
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
        </div>

        {totalPages > 1 && (
          <div className="border-t border-border pt-4 mt-4 flex items-center justify-between">
            <span className="text-[11px] text-muted-foreground">
              {t("security:accessLogs.common.page")}{" "}
              <span className="text-foreground font-semibold">{currentPage}</span> / {totalPages}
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
    </AppDrawer>
  )
}
