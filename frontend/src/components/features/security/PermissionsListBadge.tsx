import { useLocale } from "@/hooks/use-locale"

import { CheckCircle2 } from "lucide-react"

/** Props accepted by `PermissionsListBadge`. */
export interface IPermissionsListBadgeProps {
  permissions: string[] | null
}

/** Renders route permission codes as compact pills, or an "All Permissions" badge when unrestricted. */
export function PermissionsListBadge({ permissions }: IPermissionsListBadgeProps) {
  const { t } = useLocale()

  return !permissions || permissions.length === 0 ? (
    <span className="inline-flex items-center gap-1 rounded-full border border-success/20 bg-success/10 px-2.5 py-0.5 text-[11px] font-semibold text-success">
      <CheckCircle2 size={11} />
      {t("security:accessLogs.permissionMatrix.badges.allPermissions")}
    </span>
  ) : (
    <div className="flex flex-wrap gap-1">
      {permissions.map((p) => (
        <span
          key={p}
          className="rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-medium text-primary"
        >
          {p}
        </span>
      ))}
    </div>
  )
}
