import { cn } from "@/lib/utils"

import { CheckCircle2 } from "lucide-react"

const BADGE_STYLES_MAP = new Map<string, string>([
  ["GET", "bg-success/15 text-success border-success/30"],
  ["POST", "bg-warning/15 text-warning border-warning/30"],
  ["PUT", "bg-info/15 text-info border-info/30"],
  ["DELETE", "bg-destructive/15 text-destructive border-destructive/30"],
  ["PATCH", "bg-primary/15 text-primary border-primary/30"],
  ["ALL", "bg-muted text-muted-foreground border-border"],
])

/**
 * Render color badges for each HTTP Method type using semantic design tokens.
 */
export function MethodBadge({ method }: { method: string }) {
  const className = BADGE_STYLES_MAP.get(method) ?? "bg-muted text-muted-foreground border-border"
  return (
    <span
      className={cn(
        "text-[10px] font-bold px-2.5 py-0.5 rounded-full border shadow-xs inline-block",
        className,
      )}
    >
      {method}
    </span>
  )
}

/**
 * Render the list of permissions as small badges.
 * If the array is empty or null, display a tokenized "All Permissions" label.
 */
export function PermissionsListBadge({ permissions }: { permissions: string[] | null }) {
  if (!permissions || permissions.length === 0) {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] text-success font-semibold bg-success/10 px-2.5 py-0.5 rounded-full border border-success/20">
        <CheckCircle2 size={11} />
        Tất cả quyền
      </span>
    )
  }

  return (
    <div className="flex flex-wrap gap-1">
      {permissions.map((p) => (
        <span
          key={p}
          className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 font-mono"
        >
          {p}
        </span>
      ))}
    </div>
  )
}
