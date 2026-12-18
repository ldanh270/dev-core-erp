import { CardsGrid, EntityCard, ErrorState, QueryState } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { ROLE_LABELS } from "@/config/entities/employee.config"
import { useLocale } from "@/hooks/use-locale"
import type { IRole } from "@/types/security.types"

import { RefreshCw, Shield, ShieldCheck } from "lucide-react"

/** Props for the role permissions cards grid. */
export interface IRolePermissionsGridProps {
  roles?: IRole[]
  isLoading: boolean
  isError: boolean
  onRetry: () => void
  onOpenRoleDetail: (role: IRole) => void
}

function resolveRoleTitle(roleName: string): string {
  const localized = Reflect.get(ROLE_LABELS, roleName)
  return typeof localized === "string" ? localized : roleName
}

/**
 * Presenter component displaying role permissions via standardized `QueryState`, `CardsGrid`, and `EntityCard`.
 */
export function RolePermissionsGrid({
  roles = [],
  isLoading,
  isError,
  onRetry,
  onOpenRoleDetail,
}: IRolePermissionsGridProps) {
  const { t } = useLocale()
  const assignedPrefix = t("security:accessLogs.rolePermissions.card.assignedPrefix")

  return (
    <QueryState
      isLoading={isLoading}
      isError={isError}
      loadingFallback={
        <div className="py-20 flex flex-col items-center justify-center">
          <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
          <p className="text-sm text-muted-foreground mt-4">
            {t("security:accessLogs.roles.loading")}
          </p>
        </div>
      }
      errorFallback={
        <ErrorState
          title={t("security:accessLogs.common.loadErrorTitle")}
          description={t("security:accessLogs.roles.errorDescription")}
          onRetry={onRetry}
        />
      }
    >
      <CardsGrid<IRole>
        items={roles}
        keyExtractor={(role) => role.id}
        minItemWidth={280}
        emptyState={{
          icon: Shield,
          title: t("security:accessLogs.rolePermissions.empty.title"),
          description: t("security:accessLogs.rolePermissions.empty.description"),
        }}
        renderItem={(role) => {
          const isSystemAdmin = role.isSystem && role.name === "admin"
          const roleTitle = resolveRoleTitle(role.name)

          return (
            <EntityCard
              icon={isSystemAdmin ? <ShieldCheck size={20} /> : <Shield size={20} />}
              status={
                role.isSystem ? (
                  <Badge
                    variant="outline"
                    className="rounded-full text-xs font-semibold px-2 py-0.5 border-sky-500/30 text-sky-600 bg-sky-500/10 dark:text-sky-400 font-mono"
                  >
                    {t("security:accessLogs.roles.badges.systemUpper")}
                  </Badge>
                ) : undefined
              }
              title={roleTitle}
              description={
                role.description || t("security:accessLogs.rolePermissions.card.noDescription")
              }
              meta={
                <span className="text-xs text-muted-foreground font-medium truncate">
                  {assignedPrefix ? `${assignedPrefix} ` : ""}
                  <span className="font-semibold text-foreground">
                    {role.permissionsCount ?? 0}
                  </span>{" "}
                  {t("security:accessLogs.rolePermissions.card.assignedSuffix")}
                </span>
              }
              onDetail={() => onOpenRoleDetail(role)}
              detailLabel={t("security:accessLogs.rolePermissions.card.configureAction")}
            />
          )
        }}
      />
    </QueryState>
  )
}
