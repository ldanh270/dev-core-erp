import { PageCard, SectionHeader, StatusPill } from "@/components/common"
import { IconBox } from "@/components/common/IconBox"
import { TYPOGRAPHY } from "@/config/typography.config"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"
import type { IActivityLogItem } from "@/types/security.types"

import { History, Lock, type LucideIcon, ShieldCheck, UserCheck, UserX } from "lucide-react"

const ACTION_VARIANT_MAP = new Map<string, "success" | "danger" | "warning" | "neutral">([
  ["login", "success"],
  ["logout", "neutral"],
  ["failed_login", "danger"],
  ["role_assigned", "success"],
  ["role_revoked", "warning"],
  ["account_locked", "danger"],
  ["account_unlocked", "success"],
])

function parseRoleDetails(details: unknown): string {
  if (!details) return "N/A"
  try {
    const parsed = typeof details === "string" ? JSON.parse(details) : details
    return (parsed as { role?: string }).role || "N/A"
  } catch {
    return "N/A"
  }
}

interface ISecurityEventRowProps {
  icon: LucideIcon
  label: string
  subtitle: string
  statusLabel: string
  statusVariant: "success" | "danger" | "warning" | "neutral"
  timestamp: string
  colorClass: string
  isLast?: boolean
}

function SecurityEventRow({
  icon: Icon,
  label,
  subtitle,
  statusLabel,
  statusVariant,
  timestamp,
  colorClass,
  isLast,
}: ISecurityEventRowProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between py-3",
        !isLast && "border-b border-border/20",
      )}
    >
      <div className="flex items-center gap-3">
        <IconBox icon={Icon} colorClass={colorClass} size="sm" />
        <div className="flex flex-col">
          <span className={cn(TYPOGRAPHY.CELL_PRIMARY, "leading-none")}>{label}</span>
          <span className={cn(TYPOGRAPHY.CELL_SECONDARY, "mt-1")}>{subtitle}</span>
        </div>
      </div>
      <div className="flex flex-col items-end gap-1.5">
        <StatusPill label={statusLabel} variant={statusVariant} />
        <span className={cn(TYPOGRAPHY.CELL_TIME, "tabular-nums")}>{timestamp}</span>
      </div>
    </div>
  )
}

/**
 * Props for SecurityEventsSection component.
 */
export interface ISecurityEventsSectionProps {
  recentSecurityEvents: IActivityLogItem[]
  recentRoleEvents: IActivityLogItem[]
}

/**
 * Presenter component rendering recent security events and role changes lists.
 */
export function SecurityEventsSection({
  recentSecurityEvents,
  recentRoleEvents,
}: ISecurityEventsSectionProps) {
  const { t, locale } = useLocale()
  const dateLocale = locale === "en" ? "en-GB" : "vi-VN"

  const getEventActionLabel = (actionType: string): string => {
    switch (actionType) {
      case "login":
        return t("security:accessLogs.dashboard.events.actions.login")
      case "logout":
        return t("security:accessLogs.dashboard.events.actions.logout")
      case "failed_login":
        return t("security:accessLogs.dashboard.events.actions.failedLogin")
      case "role_assigned":
        return t("security:accessLogs.dashboard.events.actions.roleAssigned")
      case "role_revoked":
        return t("security:accessLogs.dashboard.events.actions.roleRevoked")
      case "account_locked":
        return t("security:accessLogs.dashboard.events.actions.accountLocked")
      case "account_unlocked":
        return t("security:accessLogs.dashboard.events.actions.accountUnlocked")
      default:
        return actionType
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <PageCard className="h-full">
        <SectionHeader
          title={t("security:accessLogs.dashboard.events.recentSecurityTitle")}
          action={<History size={16} className="text-muted-foreground" />}
        />
        <div className="mt-4 space-y-0 px-1">
          {recentSecurityEvents.length === 0 ? (
            <div className="py-12 text-center">
              <ShieldCheck className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">
                {t("security:accessLogs.dashboard.events.recentSecurityEmpty")}
              </p>
            </div>
          ) : (
            recentSecurityEvents.map((event, idx) => (
              <SecurityEventRow
                key={event.id}
                icon={event.actionType === "account_locked" ? Lock : ShieldCheck}
                label={getEventActionLabel(event.actionType)}
                subtitle={`${event.employeeName || t("security:accessLogs.common.system")} • ${event.ipAddress || t("security:accessLogs.dashboard.events.unknownIp")}`}
                statusLabel={event.actionType}
                statusVariant={ACTION_VARIANT_MAP.get(event.actionType) ?? "neutral"}
                timestamp={new Date(event.createdAt).toLocaleTimeString(dateLocale, {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
                colorClass={
                  event.actionType === "account_locked"
                    ? "bg-destructive/10 text-destructive"
                    : "bg-success/10 text-success"
                }
                isLast={idx === recentSecurityEvents.length - 1}
              />
            ))
          )}
        </div>
      </PageCard>

      <PageCard className="h-full">
        <SectionHeader
          title={t("security:accessLogs.dashboard.events.recentRolesTitle")}
          action={<UserCheck size={16} className="text-muted-foreground" />}
        />
        <div className="mt-4 space-y-0 px-1">
          {recentRoleEvents.length === 0 ? (
            <div className="py-12 text-center">
              <UserCheck className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">
                {t("security:accessLogs.dashboard.events.recentRolesEmpty")}
              </p>
            </div>
          ) : (
            recentRoleEvents.map((event, idx) => (
              <SecurityEventRow
                key={event.id}
                icon={event.actionType === "role_assigned" ? UserCheck : UserX}
                label={getEventActionLabel(event.actionType)}
                subtitle={`${event.employeeName} • ${parseRoleDetails(event.details)}`}
                statusLabel={event.actionType}
                statusVariant={ACTION_VARIANT_MAP.get(event.actionType) ?? "neutral"}
                timestamp={new Date(event.createdAt).toLocaleDateString(dateLocale)}
                colorClass={
                  event.actionType === "role_assigned"
                    ? "bg-primary/10 text-primary"
                    : "bg-warning/10 text-warning"
                }
                isLast={idx === recentRoleEvents.length - 1}
              />
            ))
          )}
        </div>
      </PageCard>
    </div>
  )
}
