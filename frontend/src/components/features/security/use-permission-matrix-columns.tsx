import { type IDataTableColumn, TABLE_COL_WIDTH, getTableColWidthPx } from "@/components/common"
import { MethodBadge } from "@/components/features/security/MethodBadge"
import { PermissionsListBadge } from "@/components/features/security/PermissionsListBadge"
import { TYPOGRAPHY } from "@/config/typography.config"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"
import type { IRouteManifestEntry } from "@/types/system/route.types"

import { useMemo } from "react"

import { Lock, Unlock } from "lucide-react"

// Main Hook

/**
 * Builds memoized table columns for the RBAC permission matrix view.
 */
export function usePermissionMatrixColumns() {
  const { t } = useLocale()

  return useMemo<IDataTableColumn<IRouteManifestEntry>[]>(
    () => [
      {
        id: "name",
        header: t("security:accessLogs.permissionMatrix.columns.apiName"),
        width: getTableColWidthPx("TITLE"),
        minWidth: `${TABLE_COL_WIDTH.TITLE}px`,
        cell: (row) => (
          <div className="flex flex-col">
            <span className={cn(TYPOGRAPHY.CELL_PRIMARY, "font-bold leading-snug")}>
              {row.name}
            </span>
            {row.description && (
              <span className={cn(TYPOGRAPHY.CELL_SECONDARY, "tracking-wide font-medium mt-0.5")}>
                {row.description}
              </span>
            )}
          </div>
        ),
      },
      {
        id: "method",
        header: t("security:accessLogs.permissionMatrix.columns.method"),
        width: getTableColWidthPx("PRIORITY"),
        minWidth: `${TABLE_COL_WIDTH.PRIORITY}px`,
        cell: (row) => <MethodBadge method={row.method} />,
      },
      {
        id: "path",
        header: t("security:accessLogs.permissionMatrix.columns.apiPath"),
        width: getTableColWidthPx("TITLE"),
        minWidth: `${TABLE_COL_WIDTH.TITLE}px`,
        cell: (row) => (
          <span className="font-mono text-xs text-foreground bg-muted/30 px-2 py-1 rounded-md border border-border/40 inline-block font-semibold">
            {row.path}
          </span>
        ),
      },
      {
        id: "access",
        header: t("security:accessLogs.permissionMatrix.columns.accessLevel"),
        width: getTableColWidthPx("STATUS"),
        minWidth: `${TABLE_COL_WIDTH.STATUS}px`,
        cell: (row) =>
          !row.authRequired ? (
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground font-semibold">
              <Unlock size={14} className="text-muted-foreground/80 shrink-0" />
              {t("security:accessLogs.permissionMatrix.access.public")}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs text-warning font-semibold">
              <Lock size={14} className="text-warning shrink-0" />
              {t("security:accessLogs.permissionMatrix.access.authenticated")}
            </span>
          ),
      },
      {
        id: "permissions",
        header: t("security:accessLogs.permissionMatrix.columns.requiredPermissions"),
        width: getTableColWidthPx("TITLE"),
        minWidth: `${TABLE_COL_WIDTH.TITLE}px`,
        cell: (row) => <PermissionsListBadge permissions={row.permissions} />,
      },
    ],
    [t],
  )
}
