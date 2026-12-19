import { type IDataTableColumn, StatusPill, TABLE_COL_WIDTH, TYPOGRAPHY } from "@/components/common"
import { Button } from "@/components/ui/button"
import {
  ACTIVITY_ACTION_VARIANTS,
  getActivityActionLabel,
  getActivityCategoryLabel,
  getSecurityCategoryVariant,
} from "@/config/entities/security.config"
import { COMMON_TEXTS } from "@/config/system.config"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"
import type { IActivityLogItem } from "@/types/security.types"

import { useMemo } from "react"

import { Activity, Eye, Globe, Key, Lock, Shield, Unlock, User } from "lucide-react"

const ACTION_VARIANT_MAP = new Map<string, string>(Object.entries(ACTIVITY_ACTION_VARIANTS))

function renderActionIcon(actionType: string) {
  if (actionType.includes("ROLE") || actionType.includes("PERMISSION")) {
    return <Shield className="size-4" />
  }
  if (actionType.includes("EMPLOYEE")) return <User className="size-4" />
  if (
    actionType.includes("password") ||
    actionType.includes("login") ||
    actionType.includes("logout")
  ) {
    return <Key className="size-4" />
  }
  if (actionType.includes("lock")) {
    return actionType.includes("unlocked") ? (
      <Unlock className="size-4" />
    ) : (
      <Lock className="size-4" />
    )
  }
  return <Activity className="size-4" />
}

function getActionIconColor(actionType: string) {
  const variant = ACTION_VARIANT_MAP.get(actionType) ?? "neutral"
  switch (variant) {
    case "success":
      return "text-emerald-500"
    case "danger":
      return "text-rose-500"
    case "warning":
      return "text-amber-500"
    case "info":
      return "text-blue-500"
    default:
      return "text-muted-foreground"
  }
}

/**
 * Custom hook producing table column definitions for the Activity Logs data table.
 *
 * @param onViewDetail Callback invoked when clicking the view details action.
 */
export function useActivityLogsColumns(onViewDetail: (id: string) => void) {
  const { t, locale } = useLocale()

  return useMemo<IDataTableColumn<IActivityLogItem>[]>(() => {
    const dateLocale = locale === "en" ? "en-GB" : "vi-VN"

    return [
      {
        id: "action",
        header: t("security:accessLogs.activityLogs.columns.action"),
        width: `${TABLE_COL_WIDTH.TITLE}px`,
        minWidth: `${TABLE_COL_WIDTH.TITLE}px`,
        sticky: true,
        cell: (log) => {
          const actionLabel = getActivityActionLabel(log.actionType)
          return (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className={cn("shrink-0", getActionIconColor(log.actionType))}>
                {renderActionIcon(log.actionType)}
              </div>
              <span className={cn("font-semibold", TYPOGRAPHY.CELL_PRIMARY)} title={actionLabel}>
                {actionLabel}
              </span>
            </div>
          )
        },
      },
      {
        id: "employee",
        header: t("security:accessLogs.activityLogs.columns.employee"),
        width: `${TABLE_COL_WIDTH.EMPLOYEE}px`,
        minWidth: `${TABLE_COL_WIDTH.EMPLOYEE}px`,
        cell: (log) => (
          <div className="min-w-0 flex flex-col justify-center">
            <p className={TYPOGRAPHY.CELL_PRIMARY} title={log.employeeName || COMMON_TEXTS.SYSTEM}>
              {log.employeeName || (
                <span className="text-muted-foreground italic">{COMMON_TEXTS.SYSTEM}</span>
              )}
            </p>
            <p className={TYPOGRAPHY.CELL_CODE}>{log.employeeId || COMMON_TEXTS.NOT_AVAILABLE}</p>
          </div>
        ),
      },
      {
        id: "category",
        header: t("security:accessLogs.activityLogs.columns.category"),
        align: "center",
        width: `${TABLE_COL_WIDTH.TYPE}px`,
        minWidth: `${TABLE_COL_WIDTH.TYPE}px`,
        cell: (log) => (
          <StatusPill
            label={getActivityCategoryLabel(log.category)}
            variant={getSecurityCategoryVariant(log.category)}
            className="px-3 py-0.5 font-bold uppercase"
          />
        ),
      },
      {
        id: "ipAddress",
        header: t("security:accessLogs.activityLogs.columns.ipAddress"),
        width: `${TABLE_COL_WIDTH.TIMESTAMP}px`,
        minWidth: `${TABLE_COL_WIDTH.TIMESTAMP}px`,
        hideBelow: "lg",
        cell: (log) => (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-muted/50 rounded-full border border-border/40 text-xs font-mono text-muted-foreground">
            <Globe className="size-3.5 opacity-50 shrink-0" />
            <span>{log.ipAddress || "—"}</span>
          </div>
        ),
      },
      {
        id: "time",
        header: t("security:accessLogs.activityLogs.columns.time"),
        width: `${TABLE_COL_WIDTH.DATE}px`,
        minWidth: `${TABLE_COL_WIDTH.DATE}px`,
        cell: (log) => (
          <div className="min-w-0 flex flex-col justify-center">
            <p className={TYPOGRAPHY.CELL_DATE}>
              {new Date(log.createdAt).toLocaleDateString(dateLocale)}
            </p>
            <p className={TYPOGRAPHY.CELL_TIME}>
              {new Date(log.createdAt).toLocaleTimeString(dateLocale, {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
        ),
      },
      {
        id: "actions",
        header: t("security:accessLogs.activityLogs.columns.details"),
        align: "center",
        width: `${TABLE_COL_WIDTH.ACTIONS}px`,
        minWidth: `${TABLE_COL_WIDTH.ACTIONS}px`,
        cell: (log) => (
          <div className="flex justify-center">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                onViewDetail(log.id)
              }}
              className="rounded-full text-muted-foreground hover:text-foreground cursor-pointer"
              title={t("security:accessLogs.activityLogs.actions.viewDetail")}
              aria-label={t("security:accessLogs.activityLogs.actions.viewDetail")}
            >
              <Eye className="size-4" />
            </Button>
          </div>
        ),
      },
    ]
  }, [onViewDetail, t, locale])
}
